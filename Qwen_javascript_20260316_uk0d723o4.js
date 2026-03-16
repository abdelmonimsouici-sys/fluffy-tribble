// إنشاء غرفة خاصة لكل مهمة
socket.on('join_room', (roomId) => {
    socket.join(roomId);
});

// إرسال الرسائل
socket.on('chat_message', (data) => {
    // إرسال للطرف الآخر فقط
    io.to(data.roomId).emit('chat_message', data);
});