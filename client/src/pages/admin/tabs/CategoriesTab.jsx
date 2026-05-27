import React, { useState, useEffect } from 'react';
import { Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Dialog, DialogTitle, DialogContent, TextField, Stack } from '@mui/material';
import { Edit, Delete, Add, Save } from '@mui/icons-material';
import { equipmentApi, adminApi } from '../../../services/api';

export default function CategoriesTab() {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [editObj, setEditObj] = useState({ title: '', logo_url: '' });

  const load = () => equipmentApi.getCategories().then(res => setData(res.data));
  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    editObj.id ? await adminApi.updateCategory(editObj.id, editObj) : await adminApi.createCategory(editObj);
    setOpen(false); load();
  };

  return (
    <Box>
      <Button variant="contained" color="secondary" startIcon={<Add />} onClick={() => { setEditObj({ title: '' }); setOpen(true); }} sx={{ mb: 3 }}>Новая категория</Button>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: '#F0F4F8' }}><TableRow>
            <TableCell><b>Изображение</b></TableCell><TableCell><b>Заголовок</b></TableCell><TableCell align="right"><b>Действия</b></TableCell>
          </TableRow></TableHead>
          <TableBody>
            {data.map(c => (
              <TableRow key={c.id} hover>
                <TableCell><img src={c.logo_url} height="30" alt=""/></TableCell>
                <TableCell fontWeight="bold">{c.title}</TableCell>
                <TableCell align="right">
                  <IconButton color="primary" onClick={() => { setEditObj(c); setOpen(true); }}><Edit fontSize="small"/></IconButton>
                  <IconButton color="error" onClick={async () => { if(window.confirm("Удалить?")) { await adminApi.deleteCategory(c.id); load(); } }}><Delete fontSize="small"/></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ bgcolor: '#102A43', color: '#fff', fontWeight: 'bold', pb: 2, mb: 1 }}>Категория</DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          <Stack spacing={3}>
            <TextField label="Заголовок" fullWidth value={editObj.title || ''} onChange={e => setEditObj({...editObj, title: e.target.value})} />
            <TextField label="URL картинки" fullWidth value={editObj.logo_url || ''} onChange={e => setEditObj({...editObj, logo_url: e.target.value})} />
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