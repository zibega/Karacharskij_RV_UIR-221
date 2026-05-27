import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Card, CardMedia, CardContent, CircularProgress } from '@mui/material';
import { equipmentApi } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Manufacturers() {
  const [mans, setMans] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    equipmentApi.getManufacturers().then(res => {
      setMans(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      <Typography variant="h4" fontWeight="900" gutterBottom>Производители</Typography>
      <Box sx={{ 
        display: 'grid', 
        // ИСПРАВЛЕНО: xs: '1fr' для мобильных
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' },
        gap: 3 
      }}>
        {mans.map(m => (
          <Card key={m.id} variant="outlined" onClick={() => navigate(`/catalog?manufacturer=${m.id}`)}
            sx={{ cursor: 'pointer', '&:hover': { borderColor: '#109648', boxShadow: 4 }, transition: '0.3s' }}>
            <Box sx={{ p: 4, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#fff' }}>
              <CardMedia component="img" image={m.logo_url} sx={{ objectFit: 'contain', maxHeight: '100%' }} />
            </Box>
            <CardContent sx={{ textAlign: 'center', bgcolor: '#F0F4F8' }}>
              <Typography variant="h6" fontWeight="bold">{m.name}</Typography>
              <Typography variant="body2" color="textSecondary">{m.country}</Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Container>
  );
}