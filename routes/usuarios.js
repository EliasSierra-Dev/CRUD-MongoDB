
const express = require('express');
const Usuario = require('../models/usuario_model');
const ruta = express.Router();
const Joi = require('joi');

const schema = Joi.object({
    nombre: Joi.string()
        .min(3)
        .max(10)
        .required(),

    password: Joi.string()
        .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')),

    email: Joi.string()
        .email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } })
})


ruta.get('/', (req, res) => {
    let resultado = listarUsuarios();
    resultado.then(usuarios => {
        res.json(usuarios)
    }).catch(err => {
        res.status(400).json({
             err
        })
    })


});

ruta.post('/', (req, res) => {

    let body = req.body;
    const { error, value } = schema.validate({ nombre: body.nombre, email: body.email });
    if (!error) {
        let resultado = crearUsuario(body)
        resultado.then(user => {
            res.json({ user});
        })
            .catch(err => {
                res.status(400).json({
                     err
                })
            });

    }else{
        res.status(400).json({
             error
        })
    }

});

ruta.put('/:email', (req, res) => {
    let body = req.body;  

    const {error, value} = schema.validate({nombre: body.nombre});
    if(!error){
         let resultado = actualizarUsuario(req.params.email, body);
        resultado.then(valor => {
            res.json({ valor: valor })
        }).catch(err => {
            res.status(400).json({ error: err })
        });
    } else{
        res.status(400).json({
            error
        })
    }

   
});

async function crearUsuario(body) {

    let usuario = new Usuario({
        email: body.email,
        nombre: body.nombre,
        password: body.password
    });

    return await usuario.save();

}

ruta.delete('/:email', (req, res) => {
    let resultado = desactivaUsuario(req.params.email);
    resultado.then(valor => {
        res.json({
            valor: valor
        })
    }).catch(err => {
        res.status(400).json({ error: err })
    })

});


async function actualizarUsuario(email, body) {

    let usuario = await Usuario.findOneAndUpdate({ email: email }, {
        $set: {
            nombre: body.nombre,
            password: body.password
        }
    }, { new: true })
    return usuario;

}

async function desactivaUsuario(email) {
    let usuario = await Usuario.findOneAndUpdate({ email: email }, {
        $set: {
            estado: false
        }
    }, { new: true })
    return usuario;

}

async function listarUsuarios() {
    let usuarios = await Usuario.find();
    return usuarios

}

module.exports = ruta;