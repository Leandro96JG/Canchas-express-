export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function getPaginationParams(queryPage?: string, queryLimit?: string): PaginationParams {
  const page = Math.max(1, parseInt(queryPage || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(queryLimit || '10', 10)));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

export function getPaginationMeta(totalItems: number, params: PaginationParams): PaginationMeta {
  const totalPages = Math.ceil(totalItems / params.limit);

  return {
    page: params.page,
    limit: params.limit,
    totalItems,
    totalPages,
    hasNextPage: params.page < totalPages,
    hasPrevPage: params.page > 1,
  };
}
