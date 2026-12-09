/* Team data / Datos del equipo.
 *
 * FOTOS: asignación confirmada por el equipo.
 *   foto-a.jpg = perfil junto a la ventana  -> alainflores-T (Alain)
 *   foto-b.jpg = de frente, con lentes      -> Gunter310 (Juan)
 *   foto-c.jpg = puño en la barbilla        -> ChryzzMT (Christian)
 * Para cambiar una foto basta con cambiar el nombre de archivo en PHOTO_BY_MEMBER.
 * null = se muestra el marcador neutro.
 * PHOTOS: confirmed mapping. Change the file name in PHOTO_BY_MEMBER to swap a photo.
 */
var PHOTO_BY_MEMBER = {
  "ChryzzMT":      "img/team/foto-c.jpg", // C: puño en la barbilla / fist on chin
  "Gunter310":     "img/team/foto-b.jpg", // B: de frente, con lentes / frontal, glasses
  "alainflores-T": "img/team/foto-a.jpg"  // A: perfil junto a la ventana / profile by the window
};

window.TEAM = [
  {
    github: "ChryzzMT",
    name: { es: "Christian Machicado", en: "Christian Machicado" },
    role: { es: "E/S mapeada, programas y editor CRUD, portal", en: "Memory-mapped I/O, programs and CRUD editor, portal" },
    bio: {
      es: "Estudiante de Ingeniería de Software en la Universidad Católica Boliviana \"San Pablo\", sede Santa Cruz. Participa en proyectos de la universidad; por ejemplo, colaboró con un tesista en Phylo. En este proyecto trabaja en la E/S mapeada (teclado y LCD), el directorio de programas y el editor CRUD, y en el portal.",
      en: "Software Engineering student at Universidad Católica Boliviana \"San Pablo\", Santa Cruz campus. Takes part in university projects; for example, he helped a thesis student with Phylo. In this project he works on memory-mapped I/O (keyboard and LCD), the program directory and CRUD editor, and the portal."
    }
  },
  {
    github: "Gunter310",
    name: { es: "Juan Escalante", en: "Juan Escalante" },
    role: { es: "Caché multinivel, memoria virtual y paginación", en: "Multilevel cache, virtual memory and paging" },
    bio: {
      es: "Estudiante de Ingeniería de Software en la Universidad Católica Boliviana \"San Pablo\", sede Santa Cruz. Participa en proyectos de la universidad; por ejemplo, colaboró con un tesista en Phylo. En este proyecto trabaja en la caché multinivel L1I, L1D y L2, y en la memoria virtual con paginación.",
      en: "Software Engineering student at Universidad Católica Boliviana \"San Pablo\", Santa Cruz campus. Takes part in university projects; for example, he helped a thesis student with Phylo. In this project he works on the multilevel cache L1I, L1D and L2, and on virtual memory with paging."
    }
  },
  {
    github: "alainflores-T",
    name: { es: "Alain Anthony Flores Tapia", en: "Alain Anthony Flores Tapia" },
    role: { es: "CPU, buses, palabra de control y metodología Kanban/Gitflow", en: "CPU, buses, control word and Kanban/Gitflow methodology" },
    bio: {
      es: "Estudiante de Ingeniería de Software en la Universidad Católica Boliviana \"San Pablo\", sede Santa Cruz. Participa en proyectos de la universidad; por ejemplo, colaboró con un tesista en Phylo. En este proyecto trabaja en la CPU, los buses con buffers tri-estado y la palabra de control, y en la metodología Kanban y Gitflow.",
      en: "Software Engineering student at Universidad Católica Boliviana \"San Pablo\", Santa Cruz campus. Takes part in university projects; for example, he helped a thesis student with Phylo. In this project he works on the CPU, the buses with tri-state buffers and the control word, and on the Kanban and Gitflow methodology."
    }
  }
].map(function (m) { m.photo = PHOTO_BY_MEMBER[m.github] || null; return m; });
