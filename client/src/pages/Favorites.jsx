import React, { useState } from 'react';
import { 
  Container, Typography, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Paper, Button, Box, IconButton, TextField, 
  useTheme, useMediaQuery, Divider 
} from '@mui/material';
import { useFavorites } from '../context/FavoritesContext';
import { Delete, Add, Remove, Edit, Check, PictureAsPdf, Print } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import html2pdf from 'html2pdf.js';

export default function Favorites() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { groups, updateQuantity, removeItem, renameGroup, deleteGroup } = useFavorites();
  const [editingId, setEditingId] = useState(null);
  const [tempTitle, setTempTitle] = useState("");

  const exportPDF = () => {
    const element = document.getElementById('print-area');
    const opt = {
      margin: 10,
      filename: 'Specification_ACS.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, ignoreElements: (el) => el.classList.contains('no-print') },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };
    html2pdf().set(opt).from(element).save();
  };

  const hasItems = groups.some(g => g.items && g.items.length > 0);

  if (!hasItems) return <Container sx={{ py: 10, textAlign: 'center' }}><Typography variant="h5">Спецификация пуста</Typography></Container>;

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" mb={4} className="no-print">
        <Typography variant="h4" fontWeight="900" color="primary">Менеджер спецификаций</Typography>
        <Box display="flex" gap={2}>
          <Button variant="outlined" startIcon={<Print />} onClick={() => window.print()}>Печать</Button>
          <Button variant="contained" color="secondary" startIcon={<PictureAsPdf />} onClick={exportPDF}>Скачать PDF</Button>
        </Box>
      </Box>

      <div id="print-area">
        <Box className="print-only" sx={{ display: 'none', mb: 3, borderBottom: '2px solid #102A43', pb: 2 }}>
            <Typography variant="h4" fontWeight="900" color="primary">СКУД-ЭКСПЕРТ</Typography>
            <Typography variant="body2">Профессиональный подбор систем безопасности. Дата: {new Date().toLocaleDateString()}</Typography>
        </Box>

        {groups.map(group => (
          group.items && group.items.length > 0 && (
            <Paper key={group.id} variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 1.5, borderColor: '#D1D9E1' }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Box display="flex" alignItems="center" gap={1}>
                  {editingId === group.id ? (
                    <Box display="flex" gap={1} className="no-print">
                      <TextField size="small" value={tempTitle} onChange={e => setTempTitle(e.target.value)} autoFocus />
                      <IconButton onClick={() => { renameGroup(group.id, tempTitle); setEditingId(null); }} color="success"><Check /></IconButton>
                    </Box>
                  ) : (
                    <>
                      <Typography variant="h5" fontWeight="800" color="secondary">{group.title}</Typography>
                      <IconButton size="small" className="no-print" data-html2canvas-ignore="true" onClick={() => { setEditingId(group.id); setTempTitle(group.title); }}>
                        <Edit fontSize="small"/>
                      </IconButton>
                    </>
                  )}
                </Box>
                <Button className="no-print" data-html2canvas-ignore="true" color="error" size="small" startIcon={<Delete />} onClick={() => deleteGroup(group.id)}>Удалить проект</Button>
              </Box>

              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#F0F4F8' }}>
                    <TableRow>
                      <TableCell><b>Производитель</b></TableCell>
                      <TableCell><b>Категория</b></TableCell>
                      <TableCell><b>Модель</b></TableCell>
                      <TableCell align="center"><b>Кол-во</b></TableCell>
                      <TableCell align="right"><b>Цена, BYN</b></TableCell>
                      <TableCell align="right"><b>Сумма, BYN</b></TableCell>
                      <TableCell align="center" className="no-print" data-html2canvas-ignore="true"><b>Удалить</b></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {group.items.map(item => (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>{item.brand_name}</TableCell>
                        <TableCell sx={{ color: '#109648', fontWeight: 'bold', fontSize: '0.8rem' }}>{item.category_title}</TableCell>
                        <TableCell>
                          <Link to={`/equipment/${item.id}`} style={{ color: '#102A43', textDecoration: 'none', fontWeight: 700 }}>
                            {item.model_name}
                          </Link>
                        </TableCell>
                        <TableCell align="center">
                          <Box display="flex" alignItems="center" justifyContent="center">
                            <IconButton className="no-print" data-html2canvas-ignore="true" size="small" onClick={() => updateQuantity(group.id, item.id, -1)}><Remove fontSize="inherit"/></IconButton>
                            <Typography sx={{ mx: 1.5, fontWeight: 'bold' }}>{item.quantity}</Typography>
                            <IconButton className="no-print" data-html2canvas-ignore="true" size="small" onClick={() => updateQuantity(group.id, item.id, 1)}><Add fontSize="inherit"/></IconButton>
                          </Box>
                        </TableCell>
                        <TableCell align="right">{item.price_byn}</TableCell>
                        <TableCell align="right"><Typography fontWeight="900" color="primary">{(item.price_byn * item.quantity).toFixed(2)}</Typography></TableCell>
                        <TableCell align="center" className="no-print" data-html2canvas-ignore="true">
                          <IconButton onClick={() => removeItem(group.id, item.id)} color="error" size="small"><Delete fontSize="small"/></IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow sx={{ bgcolor: '#fafafa' }}>
                      <TableCell colSpan={5} align="right"><b>ИТОГО ПО РАЗДЕЛУ:</b></TableCell>
                      <TableCell align="right"><Typography fontWeight="900" color="secondary">{group.items.reduce((s, i) => s + (i.price_byn * i.quantity), 0).toFixed(2)} BYN</Typography></TableCell>
                      <TableCell className="no-print" />
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )
        ))}
        
        <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #D1D9E1', textAlign: 'right' }}>
           <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.5, fontStyle: 'italic' }}>
             * Настоящая спецификация сформирована экспертной системой СКУД-ЭКСПЕРТ.
           </Typography>
           <Typography variant="caption" color="textSecondary">
             Внимание: все указанные цены являются ориентировочными и не являются публичной офертой.
           </Typography>
        </Box>
      </div>
    </Container>
  );
}