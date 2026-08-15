// Vercel Serverless Function - Vercel KV 数据接口
// 部署：直接放 api/data.js 文件即可，Vercel 会自动识别

const { kv } = require('@vercel/kv');

const DATA_KEY = 'timer_items_v1';
const PASSWORD_KEY = 'app_password_v1';
const TOKEN_KEY_PREFIX = 'auth_token:';
const SESSION_TTL = 60 * 60 * 24 * 7; // 7 天

// 简单 hash
function hashPwd(pwd){
    let h = 0;
    for(let i=0;i<pwd.length;i++){
        h = ((h<<5)-h) + pwd.charCodeAt(i);
        h |= 0;
    }
    return 'h_' + Math.abs(h).toString(36);
}

function genToken(){
    return 'tk_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// 从 cookie 读取 token
function getToken(req){
    const cookie = req.headers.cookie || '';
    const m = cookie.match(/auth_token=([^;]+)/);
    return m ? m[1] : null;
}

async function checkAuth(req){
    const token = getToken(req);
    if(!token) return false;
    const exists = await kv.exists(TOKEN_KEY_PREFIX + token);
    return exists === 1;
}

async function requireAuth(req, res){
    const ok = await checkAuth(req);
    if(!ok){
        res.status(401).json({ error: '未登录' });
        return false;
    }
    return true;
}

module.exports = async function handler(req, res){
    // CORS / Cookie 支持
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if(req.method === 'OPTIONS'){
        return res.status(200).end();
    }

    const action = req.query.action;
    let body = req.body || {};
    if(typeof body === 'string'){
        try{ body = JSON.parse(body); }catch(e){}
    }

    try{
        // 检查是否首次使用（需要设置密码）
        if(action === 'checkAuth'){
            const hasPwd = await kv.exists(PASSWORD_KEY);
            if(!hasPwd){
                return res.json({ needSetup: true });
            }
            return res.json({ needSetup: false });
        }

        // 设置密码（首次使用）
        if(action === 'setup'){
            const { password } = body;
            if(!password || password.length < 3){
                return res.status(400).json({ error: '密码至少 3 位' });
            }
            await kv.set(PASSWORD_KEY, hashPwd(password));
            const token = genToken();
            await kv.set(TOKEN_KEY_PREFIX + token, '1', { ex: SESSION_TTL });
            res.setHeader('Set-Cookie', `auth_token=${token}; Path=/; Max-Age=${SESSION_TTL}; SameSite=Lax; HttpOnly`);
            return res.json({ ok: true, message: '密码已设置' });
        }

        // 登录
        if(action === 'login'){
            const { password } = body;
            const stored = await kv.get(PASSWORD_KEY);
            if(!stored){
                return res.status(400).json({ error: '请先设置密码' });
            }
            if(stored !== hashPwd(password)){
                return res.status(401).json({ error: '密码错误' });
            }
            const token = genToken();
            await kv.set(TOKEN_KEY_PREFIX + token, '1', { ex: SESSION_TTL });
            res.setHeader('Set-Cookie', `auth_token=${token}; Path=/; Max-Age=${SESSION_TTL}; SameSite=Lax; HttpOnly`);
            return res.json({ ok: true });
        }

        // 退出
        if(action === 'logout'){
            const token = getToken(req);
            if(token){
                await kv.del(TOKEN_KEY_PREFIX + token);
            }
            res.setHeader('Set-Cookie', `auth_token=; Path=/; Max-Age=0`);
            return res.json({ ok: true });
        }

        // 以下接口需要登录
        if(!await requireAuth(req, res)) return;

        // 读取所有数据
        if(action === 'get'){
            const data = (await kv.get(DATA_KEY)) || [];
            return res.json({ data });
        }

        // 新增
        if(action === 'add'){
            const data = (await kv.get(DATA_KEY)) || [];
            const item = body.item || {};
            item._id = 'it_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
            item.createdAt = Date.now();
            data.push(item);
            await kv.set(DATA_KEY, data);
            return res.json({ ok: true, _id: item._id });
        }

        // 更新
        if(action === 'update'){
            const { id, key: k, value } = body;
            const data = (await kv.get(DATA_KEY)) || [];
            const idx = data.findIndex(it => it._id === id);
            if(idx >= 0){
                data[idx][k] = value;
                await kv.set(DATA_KEY, data);
            }
            return res.json({ ok: true });
        }

        // 删除
        if(action === 'delete'){
            const { id } = body;
            let data = (await kv.get(DATA_KEY)) || [];
            data = data.filter(it => it._id !== id);
            await kv.set(DATA_KEY, data);
            return res.json({ ok: true });
        }

        return res.status(400).json({ error: '未知操作: ' + action });

    }catch(err){
        console.error(err);
        return res.status(500).json({ error: err.message || '服务器错误' });
    }
};
