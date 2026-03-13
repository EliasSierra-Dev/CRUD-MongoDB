const mongoose = require("mongoose");

const cursosSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: true,
  },
  descripcion: {
    type: String,
    required: false,
  },
  estado: {
    type: Boolean,
    required: true,
  },
  imagen: {
    type: String,
    required: false,
  },
  alumno: {
    type: Number,
    required: true,
  },
  califica: {
    type: Number,
    default: 0,
  },
});

const Curso = mongoose.model("cursos", cursosSchema);

module.exports = Curso;
