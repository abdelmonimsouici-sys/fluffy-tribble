const calculateRating = (reviews) => {
    const total = reviews.reduce((sum, r) => sum + r.stars, 0);
    return (total / reviews.length).toFixed(1);
};

// العوامل المؤثرة:
// - جودة العمل (50%)
// - سرعة التنفيذ (30%)
// - التواصل (20%)