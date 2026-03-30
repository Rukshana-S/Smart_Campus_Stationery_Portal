const admin = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'stationeryAdmin' || req.user.role === 'amenityAdmin')) {
        next();
    } else {
        res.status(401);
        throw new Error('Not authorized as an admin');
    }
};

const stationeryAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'stationeryAdmin') {
        next();
    } else {
        res.status(401);
        throw new Error('Not authorized as Stationery Admin');
    }
};

const amenityAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'amenityAdmin') {
        next();
    } else {
        res.status(401);
        throw new Error('Not authorized as Amenity Admin');
    }
};

module.exports = { admin, stationeryAdmin, amenityAdmin };
