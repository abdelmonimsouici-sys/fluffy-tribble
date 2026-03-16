// عندما ينشر العميل مهمة
socket.on('post_task', (task) => {
    // 1. تخزين المهمة
    tasks.push(task);
    
    // 2. البحث عن خبراء متاحين
    const availableFreelancers = freelancers.filter(f => 
        f.skills.includes(task.category) && 
        f.status === 'available'
    );
    
    // 3. إرسال إشعار فوري لهم
    availableFreelancers.forEach(freelancer => {
        io.to(freelancer.socketId).emit('new_task_alert', task);
    });
});