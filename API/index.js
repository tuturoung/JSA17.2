const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../Public')));

require('dotenv').config({ path: path.join(__dirname, '../.env') });
const MongoURI = process.env.MONGODB_URI;

mongoose.connect(MongoURI)
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch((err) => {
        console.error('Error connecting to MongoDB:', err);
    });



const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, trim: true, unique: true },
    password: { type: String, required: true },
});

const User = mongoose.model('User', UserSchema);
app.get('/api/users', async (req, res) => {
    res.json({ message: "API is working" });
});

app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body || {};

        if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
            return res.status(400).json({ success: false, message: "Vui lòng nhập đủ tài khoản và mật khẩu!" });
        }

        const normalizedUsername = username.trim();
        await User.init();

        const existingUser = await User.findOne({ username: normalizedUsername });
        if (existingUser) {
            return res.status(409).json({ success: false, message: "Tên tài khoản này đã có người dùng!" });
        }

        await User.create({ username: normalizedUsername, password });
        return res.status(201).json({ success: true, message: "Đăng ký thành công!" });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: "Tên tài khoản này đã có người dùng!" });
        }

        console.error('Error registering user:', error);
        return res.status(500).json({ success: false, message: "Lỗi server khi đăng ký!" });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body || {};
        if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
            return res.status(400).json({ success: false, message: "Vui lòng nhập đủ tài khoản và mật khẩu!" });
        }

        const user = await User.findOne({ username: username.trim(), password });
        if (!user) {
            return res.status(401).json({ success: false, message: "Sai tên tài khoản hoặc mật khẩu!" });
        }
        return res.json({ success: true, message: "Đăng nhập thành công!" });
    } catch (error) {
        console.error('Error logging in:', error);
        return res.status(500).json({ success: false, message: "Lỗi server khi đăng nhập!" });
    }
});

if (!process.env.VERCEL) {
    app.listen(3000, () => {
        console.log("Server is running by link: http://localhost:3000/index.html");
    });
}
module.exports = app;
