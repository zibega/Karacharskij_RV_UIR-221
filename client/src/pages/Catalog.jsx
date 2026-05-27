import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Container, Typography, TextField, Box, MenuItem, Button, 
  IconButton, Checkbox, FormControlLabel, Divider, Paper, 
  CircularProgress, Chip, Card, CardContent, Stack, useTheme, useMediaQuery 
} from '@mui/material';

// Иконки
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkAddIcon from '@mui/icons-material/BookmarkAdd';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SearchIcon from '@mui/icons-material/Search';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';

import { equipmentApi } from '../services/api';
import { useFavorites } from '../context/FavoritesContext';
import Wizard from '../components/Wizard';

export default function Catalog() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [searchParams] = useSearchParams();
  const { toggleFavorite, isFavorite, addProjectGroup } = useFavorites();

  const [items, setItems] = useState([]);
  const [allEq, setAllEq] = useState([]);
  const [cats, setCats] = useState([]);
  const [mans, setMans] = useState([]);
  const [calculatedSets, setCalculatedSets] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  
  const [filters, setFilters] = useState({
    search: '',
    category: searchParams.get('category') || '',
    manufacturer: searchParams.get('manufacturer') || '',
    mchs: false
  });

  useEffect(() => {
    Promise.all([equipmentApi.getCategories(), equipmentApi.getManufacturers(), equipmentApi.getEquipment()])
      .then(([resCats, resMans, resAll]) => {
        setCats(resCats.data); setMans(resMans.data); setAllEq(resAll.data);
      });
  }, []);

  useEffect(() => {
    if (searchInput === filters.search) return;
    const timer = setTimeout(() => { setFilters(prev => ({ ...prev, search: searchInput })); }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search]);

  useEffect(() => {
    setLoading(true);
    equipmentApi.getEquipment(filters).then(res => { setItems(res.data); setLoading(false); });
  }, [filters]);

  const handleWizardFinish = async (data) => {
    setWizardOpen(false);
    setLoading(true);
    try {
      const res = await equipmentApi.calculateProject(data);
      setCalculatedSets(res.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { alert("Ошибка расчета"); }
    setLoading(false);
  };

  const renderFilterFields = (
    <Box>
      <Typography variant="h6" gutterBottom fontWeight="900" color="primary">Фильтры</Typography>
      <TextField 
        fullWidth label="Поиск модели" size="small" variant="outlined" value={searchInput} 
        InputProps={{ startAdornment: <SearchIcon fontSize="small" sx={{mr:1, color:'gray'}} /> }}
        onChange={e => setSearchInput(e.target.value)} 
      />
      <Divider sx={{ my: 2 }} />
      <Typography variant="caption" fontWeight="800" sx={{ mb: 1, display: 'block' }}>КАТЕГОРИЯ</Typography>
      <TextField select fullWidth size="small" sx={{ mb: 2 }} value={filters.category} onChange={e => setFilters({...filters, category: e.target.value})}>
        <MenuItem value="">Все типы</MenuItem>
        {cats.map(c => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
      </TextField>
      <Typography variant="caption" fontWeight="800" sx={{ mb: 1, display: 'block' }}>ПРОИЗВОДИТЕЛЬ</Typography>
      <TextField select fullWidth size="small" sx={{ mb: 2 }} value={filters.manufacturer} onChange={e => setFilters({...filters, manufacturer: e.target.value})}>
        <MenuItem value="">Все бренды</MenuItem>
        {mans.map(m => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}
      </TextField>
      <FormControlLabel control={<Checkbox size="small" checked={filters.mchs} onChange={e => setFilters({...filters, mchs: e.target.checked})} />} label={<Typography variant="body2" sx={{ fontWeight: 600 }}>МЧС РБ</Typography>} />
    </Box>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', gap: 4, flexDirection: isMobile ? 'column' : 'row', alignItems: 'flex-start' }}>
        
        {/* ЛЕВАЯ КОЛОНКА (Сайдбар) */}
        <Box sx={{ width: isMobile ? '100%' : 280, flexShrink: 0, position: isMobile ? 'static' : 'sticky', top: 20 }}>
          <Button 
            fullWidth variant="contained" color="secondary" size="large" 
            startIcon={<AutoFixHighIcon />} onClick={() => setWizardOpen(true)}
            sx={{ mb: 3, py: 2, fontWeight: 900 }}
          >
            МАСТЕР ПОДБОРА
          </Button>
          {!isMobile && <Paper variant="outlined" sx={{ p: 3, bgcolor: 'white', borderRadius: 1.5 }}>{renderFilterFields}</Paper>}
        </Box>

        {/* КОНТЕНТ (Сетка) */}
        <Box sx={{ flexGrow: 1, width: '100%' }}>
          {isMobile && <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>{renderFilterFields}</Paper>}
          
          {calculatedSets.length > 0 && (
            <Paper elevation={0} sx={{ p: 3, mb: 5, border: '2px solid #109648', borderRadius: 2, bgcolor: '#fff' }}>
              <Typography variant="h6" fontWeight="900" color="secondary" gutterBottom>Варианты проектных решений</Typography>
              <Stack spacing={2} sx={{ mt: 2 }}>
                {calculatedSets.map(set => (
                  <Box key={set.id} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Box><Typography fontWeight="bold" color="primary">{set.title}</Typography><Typography variant="caption">{set.description}</Typography></Box>
                    <Box display="flex" alignItems="center" gap={3}>
                        <Typography fontWeight="900">{set.totalPrice} BYN</Typography>
                        <Button variant="contained" color="secondary" size="small" onClick={() => { addProjectGroup(set); alert("Добавлено!"); }}>Выбрать</Button>
                    </Box>
                  </Box>
                ))}
              </Stack>
              <Box textAlign="center" mt={3}><Button variant="outlined" startIcon={<DeleteSweepIcon />} onClick={() => setCalculatedSets([])}>Очистить результаты подбора</Button></Box>
            </Paper>
          )}

          <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 900, color: 'primary.main' }}>Каталог ({items.length})</Typography>
          </Box>

          {loading ? <CircularProgress sx={{ display: 'block', mx: 'auto' }} /> : (
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              gap: 2.5 
            }}>
              {items.map(item => (
                <Card key={item.id} variant="outlined" sx={{ 
                  display: 'flex', flexDirection: 'column', height: '100%', 
                  position: 'relative', border: '1px solid #D1D9E1', borderRadius: 1.5,
                  '&:hover': { boxShadow: '0 8px 24px rgba(16, 42, 67, 0.1)', borderColor: '#109648' }
                }}>
                  <IconButton onClick={() => toggleFavorite(item)} sx={{ position: 'absolute', top: 8, right: 8, zIndex: 10, bgcolor: 'rgba(255,255,255,0.8)' }}>
                    {isFavorite(item.id) ? <BookmarkIcon color="primary" /> : <BookmarkAddIcon />}
                  </IconButton>

                  {/* ИСПРАВЛЕННЫЙ БЛОК ИЗОБРАЖЕНИЯ */}
                  <Box sx={{ 
                    height: 180, // Фиксированная высота для всех карточек
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    bgcolor: '#fff', // Белый фон для картинки
                    p: 2,
                    borderBottom: '1px solid #f0f0f0',
                    overflow: 'hidden'
                  }}>
                    <img 
                      src={item.main_image_url || 'https://via.placeholder.com/200?text=СКУД'} 
                      alt={item.model_name}
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '100%', 
                        objectFit: 'contain' // Сохраняет пропорции без обрезки
                      }} 
                    />
                  </Box>

                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 2 }}>
                    <Typography variant="caption" sx={{ color: '#109648', fontWeight: 900, textTransform: 'uppercase', mb: 0.2 }}>{item.category_title}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, mb: 1, display: 'block' }}>{item.brand_name}</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, height: 40, overflow: 'hidden', mb: 1, lineHeight: 1.2, color: '#102A43' }}>{item.model_name}</Typography>
                    
                    <Box sx={{ mt: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" sx={{ fontWeight: 900, color: '#102A43' }}>{item.price_byn} <small style={{fontWeight:400, fontSize:'0.7rem'}}>BYN</small></Typography>
                    </Box>

                    <Box sx={{ height: 28, mt: 1 }}>
                      {!!item.cert_mchs && (
                        <Chip icon={<VerifiedUserIcon sx={{color: '#fff !important', fontSize: '1rem'}}/>} label="МЧС РБ" size="small" sx={{ bgcolor: '#109648', color: '#fff', fontWeight: 900, fontSize: '0.6rem', borderRadius: 0.5 }} />
                      )}
                    </Box>
                    <Button fullWidth variant="outlined" component={Link} to={`/equipment/${item.id}`} sx={{ mt: 2, fontWeight: 800, borderWidth: 2 }}>Подробнее</Button>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      </Box>

      <Wizard open={wizardOpen} onClose={() => setWizardOpen(false)} onFinish={handleWizardFinish} />
    </Container>
  );
}