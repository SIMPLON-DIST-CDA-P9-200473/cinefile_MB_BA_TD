// Enveloppe d'une collection paginée (doc API, section 4) :
// { donnees: [...], pagination: { page, limite, total, totalPages } }
export function reponsePaginee<T>(donnees: T[], page: number, limite: number, total: number) {
  return {
    donnees,
    pagination: {
      page,
      limite,
      total,
      totalPages: Math.ceil(total / limite),
    },
  };
}
