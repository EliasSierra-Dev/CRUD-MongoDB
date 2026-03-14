const express = require("express");
var jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Usuario = require("../models/usuario_model");
const ruta = express.Router();
const congig = require('config');

ruta.post("/", async (req, res) => {
  try {
    const datos = await Usuario.findOne({ email: req.body.email }); // Traemos todos los datos

    if (!datos) {
      return res.status(400).json({
        err: "ok",
        msj: "Usuario o contraseña incorrectos",
      });
    }

    /* bcrypt.compare recibe dos parámetros:
    req.body.password → el password que el usuario escribió al hacer login
    datos.password → el password hasheado que está guardado en la BD */

    const passwordValido = await bcrypt.compare(
      req.body.password,
      datos.password,
    );

    if (!passwordValido) {
      return res.status(400).json({
        err: "ok",
        msj: "Usuario o contraseña incorrectos",
      });
    }
    const jwToken = jwt.sign({
        data: { _id: datos.id, nombre: datos.nombre, email: datos.email},
      }, congig.get('configToken.SEED') , { expiresIn:congig.get('configToken.expiration') },
    );
    // Tenemos que crear la variable de entorno para poder utilizar config
    // set NODE_ENV=development::: con esto indicamos que utilice el
    // archivo development.json de la carpeta config.
    res.json({
        usuario: {
            _id: datos.id,
            nombre: datos.nombre,
            email: datos.email
        }, jwToken
    });


  } catch (err) {
    res.status(400).json({
      error: "ok",
      msj: "ha ocurrido un error" + err,
    });
  }
});

module.exports = ruta;
