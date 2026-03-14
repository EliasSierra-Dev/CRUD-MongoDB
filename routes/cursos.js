const express = require("express");
const bcrypt = require("bcrypt");
const Curso = require("../models/curso_model");
const ruta = express.Router();
const Joi = require("joi");
const verificarToken = require("../middlewares/auth");

const schema = Joi.object({
  titulo: Joi.string().min(3).max(30).required(),
  descripcion: Joi.string().min(3).max(30).required(),
  estado: Joi.boolean().required(),
  alumno: Joi.number().required(),
});

ruta.get("/", verificarToken, (req, res) => {
  let listaCurso = listarCursos();
  listaCurso
    .then((cursos) => {
      res.json({ cursos });
    })
    .catch((err) => {
      res.status(400).json({ err });
    });
});

ruta.post("/", verificarToken, (req, res) => {
  let body = req.body;

  const { error, value } = schema.validate({
    titulo: body.titulo,
    descripcion: body.descripcion,
  });
  if (!error) {
    let resultado = crearCurso(body);
    resultado
      .then((curso) => {
        res.json({ curso });
      })
      .catch((err) => {
        res.status(400).json({ err });
      });
  } else {
    // ✅ Responde el error de validación
    res.status(400).json({ error: error.details[0].message });
  }
});

ruta.put("/:id", verificarToken, (req, res) => {
  const id = req.params.id;
  const body = req.body;

  const { error, value } = schema.validate({
    titulo: body.titulo,
    descripcion: body.descripcion,
    estado: body.estado,
    alumno: body.alumno,
  });
  if (!error) {
    let updateCurso = actualizarCurso(id, body);
    updateCurso
      .then((curso) => {
        res.json({ curso });
      })
      .catch((err) => {
        res.status(400).json({ err });
      });
  } else {
    res.status(400).json({ error: error.details[0].message });
  }
});

ruta.delete("/:id", verificarToken, async (req, res) => {
  try {
    const curso = await eliminarCurso(req.params.id);

    if (!curso) {
      return res.status(404).json({
        mensaje: "Curso no encontrado",
      });
    }

    res.json({
      mensaje: "Curso eliminado",
      curso,
    });
  } catch (err) {
    res.status(500).json({ err });
  }
});

async function crearCurso(body) {
  let curso = new Curso({
    titulo: body.titulo,
    descripcion: body.descripcion,
    estado: body.estado,
    alumno: body.alumno,
  });

  return await curso.save();
}

async function actualizarCurso(id, body) {
  const { titulo, descripcion, estado, alumno } = body;

  return await Curso.findByIdAndUpdate(
    id,
    { $set: { titulo, descripcion, estado, alumno } },
    {
      new: true,
      runValidators: true,
    },
  );
}

async function eliminarCurso(id) {
  let curso = await Curso.findByIdAndUpdate(
    id,
    {
      $set: {
        estado: false,
      },
    },
    { new: true },
  );
  return curso;
}

async function listarCursos() {
  let cursos = await Curso.find();
  return cursos;
}
module.exports = ruta;
