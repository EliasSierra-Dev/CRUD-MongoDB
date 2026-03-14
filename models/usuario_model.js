
const mongoose = require('mongoose');

//Creamos el Schema
const usuarioSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    nombre: {
        type: String,
        required: true 
    },
    password: {
        type: String,
        required: true
    },
    estado: {
        type: Boolean,
        default: true
    },
    imagen: {
        type: String,
        required: false
    }
});

// Creamos el objeto
const Usuario = mongoose.model('usuario', usuarioSchema);

module.exports = Usuario;