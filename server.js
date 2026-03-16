const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// تخزين البيانات مؤقتًا (في الذاكرة)
let tasks = [];
let freelancers = [];

io.on('connection', (socket) => {
    console.log('مستخدم جديد اتصل: ' + socket.id);

    // 1. عندما ينضم خبير (Freelancer)
    socket.on('join_freelancer', (data) => {
        freelancers.push({ id: socket.id, skills: data.skills, name: data.name });
        console.log(`خبير انضم: ${data.name} - مهارات: ${data.skills}`);
        
        // إرسال المهام الحالية للخبير الجديد
        socket.emit('available_tasks', tasks);
    });

    // 2. عندما ينشر عميل مهمة جديدة (Client)
    socket.on('post_task', (taskData) => {
        const newTask = {
            id: Date.now(),
            clientId: socket.id,
            ...taskData,
            status: 'pending', // pending, accepted, completed
            freelancerId: null
        };
        
        tasks.push(newTask);
        
        // إشعار جميع الخبراء المتصلين فوراً بوجود مهمة جديدة
        io.emit('new_task_alert', newTask);
        console.log('تم نشر مهمة جديدة:', taskData.title);
    });

    // 3. عندما يقبل خبير المهمة (The Match!)
    socket.on('accept_task', (data) => {
        const taskIndex = tasks.findIndex(t => t.id === data.taskId);
        if (taskIndex > -1 && tasks[taskIndex].status === 'pending') {
            
            const task = tasks[taskIndex];
            task.status = 'accepted';
            task.freelancerId = socket.id;

            // إشعار العميل بأن المهمة تم قبولها
            io.to(task.clientId).emit('task_accepted', {
                freelancerName: data.freelancerName,
                taskId: task.id
            });

            // إشعار الخبير بأنه بدأ العمل
            socket.emit('work_started', task);

            console.log(`تم الربط بين العميل والخبير للمهمة ${task.id}`);
        }
    });

    // 4. نظام الدردشة الفوري
    socket.on('chat_message', (data) => {
        // إرسال الرسالة للطرف الآخر فقط
        io.to(data.roomId).emit('chat_message', data);
    });

    socket.on('join_room', (roomId) => {
        socket.join(roomId);
    });

    socket.on('disconnect', () => {
        console.log('مستخدم غادر');
        // هنا يجب إزالة الخبير من القائمة (تبسيط للكود)
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 الخادم يعمل على http://localhost:${PORT}`);
});