export const PROFESSIONS = [
  { value: "barbeiro", label: "Barbeiro" },
  { value: "manicure", label: "Manicure" },
  { value: "fotografo", label: "Fotógrafo" },
  { value: "eletricista", label: "Eletricista" },
  { value: "tecnico", label: "Técnico" },
  { value: "professor", label: "Professor particular" },
  { value: "personal", label: "Personal trainer" },
  { value: "designer", label: "Designer" },
  { value: "mecanico", label: "Mecânico" },
  { value: "outro", label: "Outra profissão" },
];
export const professionLabel = (v) => PROFESSIONS.find((p) => p.value === v)?.label ?? "";
