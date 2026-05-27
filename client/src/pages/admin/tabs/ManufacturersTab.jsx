import React, { useState, useEffect } from 'react';
import { Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Dialog, DialogTitle, DialogContent, TextField, Stack } from '@mui/material';
import { Edit, Delete, Add, Save } from '@mui/icons-material';
import { equipmentApi, adminApi } from '../../../services/api';

export default function ManufacturersTab() {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [editObj, setEditObj] = useState({ name: '', country: '', logo_url: '', brand_weight: 1.0 });

  const load = () => equipmentApi.getManufacturers().then(res => setData(res.data));
  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    editObj.id ? await adminApi.updateManufacturer(editObj.id, editObj) : await adminApi.createManufacturer(editObj);
    setOpen(false); load();
  };

  return (
    <Box>
      <Button variant="contained" color="secondary" startIcon={<Add />} onClick={() => { setEditObj({ name: '' }); setOpen(true); }} sx={{ mb: 3 }}>Добавить бренд</Button>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: '#F0F4F8' }}><TableRow>
            <TableCell><b>Лого</b></TableCell><TableCell><b>Название</b></TableCell><TableCell><b>Страна</b></TableCell><TableCell align="right"><b>Действия</b></TableCell>
          </TableRow></TableHead>
          <TableBody>
            {data.map(m => (
              <TableRow key={m.id} hover>
                <TableCell><img src={m.logo_url} height="20" alt=""/></TableCell>
                <TableCell fontWeight="bold">{m.name}</TableCell>
                <TableCell>{m.country}</TableCell>
                <TableCell align="right">
                  <IconButton color="primary" onClick={() => { setEditObj(m); setOpen(true); }}><Edit fontSize="small"/></IconButton>
                  <IconButton color="error" onClick={async () => { if(window.confirm("Удалить?")) { await adminApi.deleteManufacturer(m.id); load(); } }}><Delete fontSize="small"/></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ bgcolor: '#102A43', color: '#fff', fontWeight: 'bold', pb: 2, mb: 1 }}>Производитель</DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          <Stack spacing={3}>
            <TextField label="Название" fullWidth value={editObj.name || ''} onChange={e => setEditObj({...editObj, name: e.target.value})} />
            <TextField label="Страна" fullWidth value={editObj.country || ''} onChange={e => setEditObj({...editObj, country: e.target.value})} />
            <TextField label="URL Логотипа" fullWidth value={editObj.logo_url || ''} onChange={e => setEditObj({...editObj, logo_url: e.target.value})} />
            <TextField label="Вес бренда (0-1)" type="number" fullWidth value={editObj.brand_weight || ''} onChange={e => setEditObj({...editObj, brand_weight: e.target.value})} />
            <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
              <Button variant="contained" fullWidth color="secondary" onClick={handleSave} startIcon={<Save />}>Сохранить</Button>
              <Button variant="outlined" fullWidth onClick={() => setOpen(false)}>Отмена</Button>
            </Box>
          </Stack>
        </DialogContent>
      </Dialog>
    </Box>
  );
}