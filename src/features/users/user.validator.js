const Joi = require('joi');

const updateUserSchema = Joi.object({
    name: Joi.string().min(2).max(50),
    phoneNumber: Joi.string().pattern(/^[0-9+]+$/).min(10).max(15),
    roleId: Joi.string().uuid(),
    status: Joi.string().valid('ACTIVE', 'INACTIVE', 'BANNED')
});

module.exports = { updateUserSchema };
