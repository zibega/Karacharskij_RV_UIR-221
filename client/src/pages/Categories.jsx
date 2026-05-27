import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Card, CardContent, CardMedia, CircularProgress } from '@mui/material';
import { equipmentApi } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Categories() {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    equipmentApi.getCategories()
      .then(res => {
        setCats(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Ошибка загрузки категорий:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress />
    </Box>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      <Typography variant="h4" fontWeight="900" color="primary" gutterBottom>
        Классификатор оборудования
      </Typography>
      <Typography variant="h6" color="textSecondary" sx={{ mb: 4, fontWeight: 400 }}>
        Выберите категорию для детального подбора компонентов СКУД
      </Typography>

      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' },
        gap: 3 
      }}>
        {cats.map(c => (
          <Card 
            key={c.id} 
            onClick={() => navigate(`/catalog?category=${c.id}`)}
            sx={{ 
              cursor: 'pointer', 
              transition: '0.3s', 
              border: '1px solid #D1D9E1',
              '&:hover': { 
                boxShadow: '0 10px 25px rgba(16, 42, 67, 0.15)', 
                transform: 'translateY(-5px)',
                borderColor: 'secondary.main' 
              }
            }}
          >
            <Box sx={{ p: 3, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#fff' }}>
              <CardMedia 
                component="img" 
                // ТЕПЕРЬ ИСПОЛЬЗУЕТСЯ ПОЛЕ ИЗ ВАШЕЙ БД
                image={c.logo_url || 'https://via.placeholder.com/200?text=СКУД'} 
                sx={{ objectFit: 'contain', maxHeight: '100%' }} 
                alt={c.title}
              />
            </Box>
            <CardContent sx={{ textAlign: 'center', bgcolor: '#F0F4F8', py: 2 }}>
              <Typography variant="subtitle1" fontWeight="800" color="primary">
                {c.title}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Container>
  );
}