import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Grid, Typography, Box, Paper, Divider, Chip, Button, List, ListItem, ListItemText } from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import DescriptionIcon from '@mui/icons-material/Description';
import { equipmentApi } from '../services/api';

export default function Product() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    equipmentApi.getById(id).then(res => setData(res.data));
  }, [id]);

  if (!data) return null;

  return (
    <Container sx={{ py: 6 }}>
      <Grid container spacing={6}>
        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
            <img src={data.main_image_url} alt={data.model_name} style={{ maxWidth: '100%' }} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={7}>
          <Typography variant="h4" gutterBottom>{data.model_name}</Typography>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <Typography variant="h3" color="primary" fontWeight="900">{data.price_byn} BYN</Typography>
            {!!data.cert_mchs && (
              <Chip icon={<VerifiedUserIcon sx={{ color: '#fff !important' }} />} label="СЕРТИФИКАТ МЧС" sx={{ bgcolor: '#009639', color: '#fff', fontWeight: 900, p: 2 }} />
            )}
          </Box>
          <Typography variant="body1" paragraph>{data.description}</Typography>
          <Typography variant="h6" gutterBottom>Характеристики</Typography>
          <Divider />
          <List dense>
            {data.specifications?.map((s, i) => (
              <ListItem key={i} divider><ListItemText primary={s.spec_name} /> <Typography fontWeight="bold">{s.spec_value}</Typography></ListItem>
            ))}
          </List>
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            {data.attachments?.map((f, i) => (
              <Button key={i} variant="outlined" startIcon={<DescriptionIcon />} href={f.file_url} target="_blank">{f.file_label}</Button>
            ))}
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}