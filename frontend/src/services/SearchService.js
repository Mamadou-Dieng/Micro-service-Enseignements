import api from './api';

const SearchService = {
    globalSearch: (q) => api.get('/api/parametres/search', { params: { q } }),
};

export default SearchService;
