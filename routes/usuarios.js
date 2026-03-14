const express = require("express");
const jwt = require('jsonwebtoken');
const config = require('config');
const bcrypt = require('bcrypt');
const Usuario = require("../models/usuario_model");
const ruta = express.Router();
const Joi = require("joi");
const verificarToken = require("../middlewares/auth");

const schema = Joi.object({
  nombre: Joi.string().min(3).max(10).required(),

  password: Joi.string().pattern(new RegExp("^[a-zA-Z0-9]{3,30}$")),

  email: Joi.string().email({
    minDomainSegments: 2,
    tlds: { allow: ["com", "net"] },
  }),
});



ruta.get("/", verificarToken, (req, res) => {
  let resultado = listarUsuarios();
  resultado
    .then((usuarios) => {
      res.json(usuarios);
    })
    .catch((err) => {
      res.status(400).json({
        err,
      });
    });
});

ruta.post("/", verificarToken,  async (req, res) => {
  try {
    let body = req.body;

    // validar datos
    const { error } = schema.validate({
      nombre: body.nombre,
      email: body.email,
    });

    if (error) {
      return res.status(400).json({
        error: error.details[0].message,
      });
    }

    // verificar si el usuario existe
    const user = await Usuario.findOne({ email: body.email });

    if (user) {
      return res.status(400).json({
        mensaje: "El usuario ya existe",
      });
    }

    // crear usuario
    const nuevoUsuario = await crearUsuario(body);

    res.json({
      nombre: nuevoUsuario.nombre,
      email: nuevoUsuario.email,
    });
  } catch (err) {
    res.status(500).json({
      error: "Error del servidor",
    });
  }
});

ruta.put("/:email", verificarToken,  (req, res) => {
  let body = req.body;

  const { error, value } = schema.validate({ nombre: body.nombre });
  if (!error) {
    let resultado = actualizarUsuario(req.params.email, body);
    resultado
      .then((valor) => {
        res.json({
          nombre: valor.nombre,
          email: valor.email,
        });
      })
      .catch((err) => {
        res.status(400).json({ error: err });
      });
  } else {
    res.status(400).json({
      error,
    });
  }
});

async function crearUsuario(body) {
  let usuario = new Usuario({
    email: body.email,
    nombre: body.nombre,
    password: bcrypt.hashSync( body.password, 10 )
  });

  return await usuario.save();
}

ruta.delete("/:email", verificarToken, (req, res) => {
  let resultado = desactivaUsuario(req.params.email);
 
  resultado
    .then((valor) => {
      res.json({
        nombre: valor.nombre,
        email: valor.email,
      });
    })
    .catch((err) => {
      res.status(400).json({ error: 'el usuario no existe' });
    });
});

async function actualizarUsuario(email, body) {
  let usuario = await Usuario.findOneAndUpdate(
    { email: email },
    {
      $set: {
        nombre: body.nombre,
        password: body.password,
      },
    },
    { new: true },
  );
  return usuario;
}

async function desactivaUsuario(email) {
  let usuario = await Usuario.findOneAndUpdate(
    { email: email },
    {
      $set: {
        estado: false,
      },
    },
    { new: true },
  );
  return usuario;
}

async function listarUsuarios() {
  let usuarios = await Usuario.find().select({
    nombre: 1,
    email: 1,
    estado: 1,
  });
  return usuarios;
}

module.exports = ruta;
