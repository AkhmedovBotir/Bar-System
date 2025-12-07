require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../src/models/admin.model');

const createSuperAdmin = async () => {
    try {
        // MongoDB ga ulanish
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('MongoDB ga ulandi');

        // Avval admin mavjudligini tekshirish
        const existingAdmin = await Admin.findOne({ username: 'super' });
        if (existingAdmin) {
            console.log('Super admin allaqachon mavjud!');
            process.exit(0);
        }

        // Yangi admin yaratish
        const superAdmin = new Admin({
            username: 'super',
            password: 'super123',
            name: 'Super Admin'
        });

        await superAdmin.save();
        console.log('Super admin muvaffaqiyatli yaratildi!');
        console.log('Username:', superAdmin.username);
        console.log('Name:', superAdmin.name);

    } catch (error) {
        console.error('Xatolik yuz berdi:', error.message);
    } finally {
        // MongoDB dan uzilish
        await mongoose.disconnect();
        process.exit(0);
    }
};

createSuperAdmin();
