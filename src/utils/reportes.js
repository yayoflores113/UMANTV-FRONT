import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

// ============================================
// UTILIDADES GENERALES
// ============================================

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(amount);
};

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// ============================================
// REPORTES EN PDF
// ============================================

export const generarPDF = {
  
  // REPORTE DE CLIENTES
  clientes: (clientes) => {
    const doc = new jsPDF();
    
    // Encabezado
    doc.setFontSize(18);
    doc.text('Umán TV - Reporte de Clientes', 14, 20);
    
    doc.setFontSize(11);
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-MX')}`, 14, 28);
    doc.text(`Total de clientes: ${clientes.length}`, 14, 35);
    
    // Tabla
    const tableData = clientes.map(c => [
      c.nombre_comercial,
      c.nombre_contacto || 'N/A',
      c.telefono || 'N/A',
      c.email || 'N/A',
      c.rfc || 'N/A',
      c.activo ? 'Activo' : 'Inactivo'
    ]);
    
    autoTable(doc, {
      startY: 45,
      head: [['Empresa', 'Contacto', 'Teléfono', 'Email', 'RFC', 'Estado']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 }
    });
    
    doc.save(`Clientes_${new Date().toISOString().split('T')[0]}.pdf`);
  },

  // REPORTE DE CONTRATOS
  contratos: (contratos) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Umán TV - Reporte de Contratos', 14, 20);
    
    doc.setFontSize(11);
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-MX')}`, 14, 28);
    doc.text(`Total de contratos: ${contratos.length}`, 14, 35);
    
    const tableData = contratos.map(c => [
      c.numero_contrato,
      c.cliente?.nombre_comercial || 'N/A',
      formatDate(c.fecha_inicio),
      formatDate(c.fecha_fin),
      formatCurrency(c.monto_total),
      c.estado
    ]);
    
    autoTable(doc, {
      startY: 45,
      head: [['No. Contrato', 'Cliente', 'Fecha Inicio', 'Fecha Fin', 'Monto', 'Estado']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 }
    });
    
    doc.save(`Contratos_${new Date().toISOString().split('T')[0]}.pdf`);
  },

  // REPORTE DE EQUIPOS
  equipos: (equipos) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Umán TV - Inventario de Equipos', 14, 20);
    
    doc.setFontSize(11);
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-MX')}`, 14, 28);
    doc.text(`Total de equipos: ${equipos.length}`, 14, 35);
    
    // Estadísticas
    const disponibles = equipos.filter(e => e.estado === 'disponible').length;
    const enUso = equipos.filter(e => e.estado === 'en_uso').length;
    const mantenimiento = equipos.filter(e => e.estado === 'mantenimiento').length;
    
    doc.text(`Disponibles: ${disponibles} | En Uso: ${enUso} | Mantenimiento: ${mantenimiento}`, 14, 42);
    
    const tableData = equipos.map(e => [
      e.nombre,
      e.categoria?.nombre || 'N/A',
      e.numero_serie || 'N/A',
      e.marca || 'N/A',
      e.estado,
      e.activo ? 'Activo' : 'Inactivo'
    ]);
    
    autoTable(doc, {
      startY: 50,
      head: [['Equipo', 'Categoría', 'Serie', 'Marca', 'Estado', 'Activo']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 }
    });
    
    doc.save(`Equipos_${new Date().toISOString().split('T')[0]}.pdf`);
  },

  // REPORTE FINANCIERO
  financiero: (anticipos, pagos, gastos, fechaInicio, fechaFin) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Umán TV - Reporte Financiero', 14, 20);
    
    doc.setFontSize(11);
    doc.text(`Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`, 14, 28);
    
    // Resumen
    const totalPagos = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    const totalGastos = gastos.reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const balance = totalPagos - totalGastos;
    
    doc.setFontSize(12);
    doc.text('RESUMEN EJECUTIVO', 14, 40);
    doc.setFontSize(10);
    doc.text(`Total Pagos: ${formatCurrency(totalPagos)}`, 14, 48);
    doc.text(`Total Gastos: ${formatCurrency(totalGastos)}`, 14, 55);
    doc.text(`Balance: ${formatCurrency(balance)}`, 14, 62);
    
    // Tabla de Anticipos
    doc.setFontSize(12);
    doc.text('ANTICIPOS', 14, 75);
    
    const anticiposData = anticipos.map(a => [
      formatDate(a.fecha_solicitud),
      a.usuario_solicitante?.nombre_completo || 'N/A',
      formatCurrency(a.monto),
      a.estado
    ]);
    
    autoTable(doc, {
      startY: 80,
      head: [['Fecha', 'Solicitante', 'Monto', 'Estado']],
      body: anticiposData,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 }
    });
    
    // Tabla de Pagos
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.text('PAGOS', 14, finalY);
    
    const pagosData = pagos.map(p => [
      formatDate(p.fecha_pago),
      p.beneficiario,
      formatCurrency(p.monto),
      p.metodo_pago
    ]);
    
    autoTable(doc, {
      startY: finalY + 5,
      head: [['Fecha', 'Beneficiario', 'Monto', 'Método']],
      body: pagosData,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 }
    });
    
    doc.save(`Reporte_Financiero_${new Date().toISOString().split('T')[0]}.pdf`);
  },

  // REPORTE DE GASTOS
  gastos: (gastos, fechaInicio, fechaFin) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Umán TV - Reporte de Gastos', 14, 20);
    
    doc.setFontSize(11);
    doc.text(`Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`, 14, 28);
    
    // Totales por categoría
    const totalOperativo = gastos.filter(g => g.categoria === 'operativo').reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const totalAdministrativo = gastos.filter(g => g.categoria === 'administrativo').reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const totalEquipo = gastos.filter(g => g.categoria === 'equipo').reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const totalOtro = gastos.filter(g => g.categoria === 'otro').reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const total = totalOperativo + totalAdministrativo + totalEquipo + totalOtro;
    
    doc.setFontSize(12);
    doc.text('RESUMEN POR CATEGORÍA', 14, 40);
    doc.setFontSize(10);
    doc.text(`Operativo: ${formatCurrency(totalOperativo)}`, 14, 48);
    doc.text(`Administrativo: ${formatCurrency(totalAdministrativo)}`, 14, 55);
    doc.text(`Equipo: ${formatCurrency(totalEquipo)}`, 14, 62);
    doc.text(`Otro: ${formatCurrency(totalOtro)}`, 14, 69);
    doc.text(`TOTAL: ${formatCurrency(total)}`, 14, 76);
    
    const tableData = gastos.map(g => [
      formatDate(g.fecha_gasto),
      g.concepto,
      g.categoria,
      formatCurrency(g.monto),
      g.estado
    ]);
    
    autoTable(doc, {
      startY: 85,
      head: [['Fecha', 'Concepto', 'Categoría', 'Monto', 'Estado']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 }
    });
    
    doc.save(`Gastos_${new Date().toISOString().split('T')[0]}.pdf`);
  },

  // REPORTE COMPLETO DE FINANZAS (Anticipos con todos sus pagos)
  finanzasCompleto: (anticipos, pagos, clientes, contratos, fechaInicio, fechaFin) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Umán TV - Reporte Financiero Detallado', 14, 20);
    
    doc.setFontSize(11);
    if (fechaInicio && fechaFin) {
      doc.text(`Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`, 14, 28);
    } else {
      doc.text(`Fecha: ${new Date().toLocaleDateString('es-MX')}`, 14, 28);
    }
    
    let yPos = 40;
    
    // Resumen ejecutivo
    const totalAnticipos = anticipos.reduce((sum, a) => sum + parseFloat(a.monto_total_trabajo || a.monto), 0);
    const totalPagado = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    
    doc.setFontSize(12);
    doc.text('RESUMEN EJECUTIVO', 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.text(`Total en Anticipos: ${formatCurrency(totalAnticipos)}`, 14, yPos);
    yPos += 6;
    doc.text(`Total Pagado: ${formatCurrency(totalPagado)}`, 14, yPos);
    yPos += 6;
    doc.text(`Cantidad de Anticipos: ${anticipos.length}`, 14, yPos);
    yPos += 6;
    doc.text(`Cantidad de Pagos: ${pagos.length}`, 14, yPos);
    yPos += 15;
    
    // Detalle por anticipo
    doc.setFontSize(12);
    doc.text('DETALLE POR ANTICIPO', 14, yPos);
    yPos += 5;
    
    anticipos.forEach((anticipo, index) => {
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }
      
      const pagosAnticipo = pagos.filter(p => p.anticipo_id === anticipo.id);
      const totalPagadoAnticipo = pagosAnticipo.reduce((sum, p) => sum + parseFloat(p.monto), 0);
      const montoTotal = parseFloat(anticipo.monto_total_trabajo || anticipo.monto);
      const saldo = montoTotal - totalPagadoAnticipo;
      
      // Encontrar cliente asociado (a través de contrato si existe)
      let clienteInfo = 'N/A';
      let contratoInfo = 'N/A';
      
      if (anticipo.cobertura?.contrato_id) {
        const contrato = contratos.find(c => c.id === anticipo.cobertura.contrato_id);
        if (contrato) {
          contratoInfo = contrato.numero_contrato;
          const cliente = clientes.find(c => c.id === contrato.cliente_id);
          if (cliente) {
            clienteInfo = cliente.nombre_comercial;
          }
        }
      }
      
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.text(`${index + 1}. ${anticipo.concepto}`, 14, yPos);
      doc.setFont(undefined, 'normal');
      yPos += 6;
      
      doc.setFontSize(9);
      doc.text(`Cliente: ${clienteInfo}`, 20, yPos);
      yPos += 5;
      doc.text(`Contrato: ${contratoInfo}`, 20, yPos);
      yPos += 5;
      doc.text(`Solicitante: ${anticipo.solicitante?.nombre_completo || 'N/A'}`, 20, yPos);
      yPos += 5;
      doc.text(`Estado: ${anticipo.estado}`, 20, yPos);
      yPos += 5;
      doc.text(`Monto Total: ${formatCurrency(montoTotal)}`, 20, yPos);
      yPos += 5;
      doc.text(`Total Pagado: ${formatCurrency(totalPagadoAnticipo)} (${pagosAnticipo.length} pago${pagosAnticipo.length !== 1 ? 's' : ''})`, 20, yPos);
      yPos += 5;
      doc.text(`Saldo Pendiente: ${formatCurrency(saldo)}`, 20, yPos);
      yPos += 8;
      
      // Tabla de pagos
      if (pagosAnticipo.length > 0) {
        const pagosData = pagosAnticipo.map((p, idx) => [
          idx === 0 ? 'Anticipo Inicial' : `Pago #${idx}`,
          formatDate(p.fecha_pago),
          p.metodo_pago,
          formatCurrency(p.monto)
        ]);
        
        autoTable(doc, {
          startY: yPos,
          head: [['Tipo', 'Fecha', 'Método', 'Monto']],
          body: pagosData,
          theme: 'plain',
          styles: { fontSize: 8 },
          margin: { left: 25 }
        });
        
        yPos = doc.lastAutoTable.finalY + 10;
      }
    });
    
    doc.save(`Reporte_Finanzas_Completo_${new Date().toISOString().split('T')[0]}.pdf`);
  },

  // REPORTE INDIVIDUAL DE ANTICIPO (para mostrar al cliente)
  anticipoIndividual: (anticipo, pagos, clientes, contratos) => {
    const doc = new jsPDF();
    
    const montoTotal = parseFloat(anticipo.monto_total_trabajo || anticipo.monto);
    const totalPagado = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    const saldoPendiente = montoTotal - totalPagado;
    
    // Buscar información del cliente
    let clienteInfo = 'N/A';
    let contratoInfo = 'N/A';
    let clienteTelefono = '';
    let clienteEmail = '';
    
    if (anticipo.cobertura_id && anticipo.cobertura) {
      const cobertura = anticipo.cobertura;
      if (cobertura.contrato_id) {
        const contrato = contratos.find(c => c.id === cobertura.contrato_id);
        if (contrato) {
          contratoInfo = contrato.numero_contrato;
          const cliente = clientes.find(c => c.id === contrato.cliente_id);
          if (cliente) {
            clienteInfo = cliente.nombre_comercial;
            clienteTelefono = cliente.telefono || 'N/A';
            clienteEmail = cliente.email || 'N/A';
          }
        }
      }
    }
    
    // Encabezado
    doc.setFontSize(20);
    doc.text('UMÁN TV', 14, 20);
    doc.setFontSize(12);
    doc.text('Estado de Cuenta - Anticipo', 14, 28);
    
    doc.setFontSize(10);
    doc.text(`Fecha de emisión: ${new Date().toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })}`, 14, 35);
    
    // Línea separadora
    doc.setLineWidth(0.5);
    doc.line(14, 40, 196, 40);
    
    let yPos = 48;
    
    // Información del Cliente
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('INFORMACIÓN DEL CLIENTE', 14, yPos);
    doc.setFont(undefined, 'normal');
    yPos += 8;
    
    doc.setFontSize(10);
    doc.text(`Cliente: ${clienteInfo}`, 14, yPos);
    yPos += 6;
    doc.text(`Contrato: ${contratoInfo}`, 14, yPos);
    yPos += 6;
    doc.text(`Teléfono: ${clienteTelefono}`, 14, yPos);
    yPos += 6;
    doc.text(`Email: ${clienteEmail}`, 14, yPos);
    yPos += 10;
    
    // Información del Trabajo
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('DESCRIPCIÓN DEL TRABAJO', 14, yPos);
    doc.setFont(undefined, 'normal');
    yPos += 8;
    
    doc.setFontSize(10);
    doc.text(`Concepto: ${anticipo.concepto}`, 14, yPos);
    yPos += 6;
    doc.text(`Fecha de solicitud: ${formatDate(anticipo.fecha_solicitud)}`, 14, yPos);
    yPos += 6;
    doc.text(`Solicitante: ${anticipo.solicitante?.nombre_completo || 'N/A'}`, 14, yPos);
    yPos += 6;
    doc.text(`Estado: ${anticipo.estado.toUpperCase()}`, 14, yPos);
    yPos += 10;
    
    // Resumen Financiero - En recuadro destacado
    doc.setFillColor(240, 248, 255); // Azul claro
    doc.rect(14, yPos, 182, 35, 'F');
    
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    yPos += 8;
    doc.text('RESUMEN FINANCIERO', 20, yPos);
    doc.setFont(undefined, 'normal');
    yPos += 8;
    
    doc.setFontSize(11);
    doc.text(`Monto Total del Trabajo:`, 20, yPos);
    doc.text(formatCurrency(montoTotal), 150, yPos, { align: 'right' });
    yPos += 7;
    
    doc.setTextColor(0, 128, 0); // Verde
    doc.text(`Total Pagado:`, 20, yPos);
    doc.text(formatCurrency(totalPagado), 150, yPos, { align: 'right' });
    yPos += 7;
    
    doc.setTextColor(saldoPendiente > 0 ? 255 : 0, saldoPendiente > 0 ? 140 : 128, 0); // Naranja o Verde
    doc.setFont(undefined, 'bold');
    doc.text(`Saldo Pendiente:`, 20, yPos);
    doc.text(formatCurrency(saldoPendiente), 150, yPos, { align: 'right' });
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0); // Volver a negro
    
    yPos += 15;
    
    // Detalle de Pagos
    if (pagos.length > 0) {
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('DETALLE DE PAGOS REALIZADOS', 14, yPos);
      doc.setFont(undefined, 'normal');
      yPos += 5;
      
      const pagosData = pagos.map((p, idx) => [
        idx === 0 ? 'Anticipo Inicial' : `Pago #${idx}`,
        formatDate(p.fecha_pago),
        p.metodo_pago.toUpperCase(),
        p.referencia || 'N/A',
        formatCurrency(p.monto)
      ]);
      
      autoTable(doc, {
        startY: yPos,
        head: [['Tipo de Pago', 'Fecha', 'Método', 'Referencia', 'Monto']],
        body: pagosData,
        theme: 'striped',
        headStyles: { 
          fillColor: [37, 99, 235],
          fontSize: 10,
          fontStyle: 'bold'
        },
        styles: { 
          fontSize: 9,
          cellPadding: 3
        },
        columnStyles: {
          4: { halign: 'right', fontStyle: 'bold' }
        }
      });
      
      yPos = doc.lastAutoTable.finalY + 10;
    }
    
    // Pie de página
    const pageHeight = doc.internal.pageSize.height;
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Este documento es un comprobante de los pagos realizados.', 14, pageHeight - 20);
    doc.text('Para cualquier aclaración contacte a Umán TV.', 14, pageHeight - 15);
    doc.text(`Documento generado el ${new Date().toLocaleDateString('es-MX')} a las ${new Date().toLocaleTimeString('es-MX')}`, 14, pageHeight - 10);
    
    doc.save(`Anticipo_${anticipo.id}_${clienteInfo.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
  }
};

// ============================================
// REPORTES EN EXCEL
// ============================================

export const generarExcel = {
  
  // REPORTE DE CLIENTES
  clientes: (clientes) => {
    const ws_data = [
      ['UMÁN TV - REPORTE DE CLIENTES'],
      [`Fecha: ${new Date().toLocaleDateString('es-MX')}`],
      [`Total: ${clientes.length} clientes`],
      [],
      ['Empresa', 'Contacto', 'Teléfono', 'Email', 'RFC', 'Dirección', 'Estado']
    ];
    
    clientes.forEach(c => {
      ws_data.push([
        c.nombre_comercial,
        c.nombre_contacto || 'N/A',
        c.telefono || 'N/A',
        c.email || 'N/A',
        c.rfc || 'N/A',
        c.direccion || 'N/A',
        c.activo ? 'Activo' : 'Inactivo'
      ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(ws_data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Clientes');
    
    XLSX.writeFile(wb, `Clientes_${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  // REPORTE DE CONTRATOS
  contratos: (contratos) => {
    const ws_data = [
      ['UMÁN TV - REPORTE DE CONTRATOS'],
      [`Fecha: ${new Date().toLocaleDateString('es-MX')}`],
      [`Total: ${contratos.length} contratos`],
      [],
      ['No. Contrato', 'Cliente', 'Fecha Inicio', 'Fecha Fin', 'Monto Total', 'Estado', 'Descripción']
    ];
    
    contratos.forEach(c => {
      ws_data.push([
        c.numero_contrato,
        c.cliente?.nombre_comercial || 'N/A',
        formatDate(c.fecha_inicio),
        formatDate(c.fecha_fin),
        parseFloat(c.monto_total),
        c.estado,
        c.descripcion || 'N/A'
      ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(ws_data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Contratos');
    
    XLSX.writeFile(wb, `Contratos_${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  // REPORTE DE EQUIPOS
  equipos: (equipos) => {
    const ws_data = [
      ['UMÁN TV - INVENTARIO DE EQUIPOS'],
      [`Fecha: ${new Date().toLocaleDateString('es-MX')}`],
      [`Total: ${equipos.length} equipos`],
      [],
      ['Equipo', 'Categoría', 'No. Serie', 'Marca', 'Modelo', 'Estado', 'Activo']
    ];
    
    equipos.forEach(e => {
      ws_data.push([
        e.nombre,
        e.categoria?.nombre || 'N/A',
        e.numero_serie || 'N/A',
        e.marca || 'N/A',
        e.modelo || 'N/A',
        e.estado,
        e.activo ? 'Activo' : 'Inactivo'
      ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(ws_data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Equipos');
    
    XLSX.writeFile(wb, `Equipos_${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  // REPORTE FINANCIERO
  financiero: (anticipos, pagos, gastos, fechaInicio, fechaFin) => {
    const wb = XLSX.utils.book_new();
    
    // Hoja de Resumen
    const totalPagos = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    const totalGastos = gastos.reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const balance = totalPagos - totalGastos;
    
    const resumen_data = [
      ['UMÁN TV - REPORTE FINANCIERO'],
      [`Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`],
      [],
      ['RESUMEN EJECUTIVO'],
      ['Total Pagos', totalPagos],
      ['Total Gastos', totalGastos],
      ['Balance', balance]
    ];
    
    const ws_resumen = XLSX.utils.aoa_to_sheet(resumen_data);
    XLSX.utils.book_append_sheet(wb, ws_resumen, 'Resumen');
    
    // Hoja de Anticipos
    const anticipos_data = [
      ['ANTICIPOS'],
      ['Fecha', 'Solicitante', 'Monto Total', 'Anticipo', 'Saldo', 'Estado']
    ];
    
    anticipos.forEach(a => {
      anticipos_data.push([
        formatDate(a.fecha_solicitud),
        a.usuario_solicitante?.nombre_completo || 'N/A',
        parseFloat(a.monto_total_trabajo || a.monto),
        parseFloat(a.monto),
        parseFloat(a.monto_total_trabajo || a.monto) - parseFloat(a.monto),
        a.estado
      ]);
    });
    
    const ws_anticipos = XLSX.utils.aoa_to_sheet(anticipos_data);
    XLSX.utils.book_append_sheet(wb, ws_anticipos, 'Anticipos');
    
    // Hoja de Pagos
    const pagos_data = [
      ['PAGOS'],
      ['Fecha', 'Beneficiario', 'Monto', 'Método', 'Concepto']
    ];
    
    pagos.forEach(p => {
      pagos_data.push([
        formatDate(p.fecha_pago),
        p.beneficiario,
        parseFloat(p.monto),
        p.metodo_pago,
        p.concepto
      ]);
    });
    
    const ws_pagos = XLSX.utils.aoa_to_sheet(pagos_data);
    XLSX.utils.book_append_sheet(wb, ws_pagos, 'Pagos');
    
    // Hoja de Gastos
    const gastos_data = [
      ['GASTOS'],
      ['Fecha', 'Concepto', 'Categoría', 'Monto', 'Estado']
    ];
    
    gastos.forEach(g => {
      gastos_data.push([
        formatDate(g.fecha_gasto),
        g.concepto,
        g.categoria,
        parseFloat(g.monto),
        g.estado
      ]);
    });
    
    const ws_gastos = XLSX.utils.aoa_to_sheet(gastos_data);
    XLSX.utils.book_append_sheet(wb, ws_gastos, 'Gastos');
    
    XLSX.writeFile(wb, `Reporte_Financiero_${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  // REPORTE DE GASTOS
  gastos: (gastos, fechaInicio, fechaFin) => {
    const totalOperativo = gastos.filter(g => g.categoria === 'operativo').reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const totalAdministrativo = gastos.filter(g => g.categoria === 'administrativo').reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const totalEquipo = gastos.filter(g => g.categoria === 'equipo').reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const totalOtro = gastos.filter(g => g.categoria === 'otro').reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const total = totalOperativo + totalAdministrativo + totalEquipo + totalOtro;
    
    const ws_data = [
      ['UMÁN TV - REPORTE DE GASTOS'],
      [`Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`],
      [],
      ['RESUMEN POR CATEGORÍA'],
      ['Operativo', totalOperativo],
      ['Administrativo', totalAdministrativo],
      ['Equipo', totalEquipo],
      ['Otro', totalOtro],
      ['TOTAL', total],
      [],
      ['DETALLE DE GASTOS'],
      ['Fecha', 'Concepto', 'Categoría', 'Monto', 'Estado', 'Observaciones']
    ];
    
    gastos.forEach(g => {
      ws_data.push([
        formatDate(g.fecha_gasto),
        g.concepto,
        g.categoria,
        parseFloat(g.monto),
        g.estado,
        g.observaciones || 'N/A'
      ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(ws_data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Gastos');
    
    XLSX.writeFile(wb, `Gastos_${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  // REPORTE COMPLETO DE FINANZAS (Anticipos con todos sus pagos) - EXCEL
  finanzasCompleto: (anticipos, pagos, clientes, contratos, fechaInicio, fechaFin) => {
    const wb = XLSX.utils.book_new();
    
    // HOJA 1: Resumen
    const totalAnticipos = anticipos.reduce((sum, a) => sum + parseFloat(a.monto_total_trabajo || a.monto), 0);
    const totalPagado = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    
    const resumen_data = [
      ['UMÁN TV - REPORTE FINANCIERO DETALLADO'],
      fechaInicio && fechaFin ? [`Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`] : [`Fecha: ${new Date().toLocaleDateString('es-MX')}`],
      [],
      ['RESUMEN EJECUTIVO'],
      ['Total en Anticipos', totalAnticipos],
      ['Total Pagado', totalPagado],
      ['Saldo General', totalAnticipos - totalPagado],
      ['Cantidad de Anticipos', anticipos.length],
      ['Cantidad de Pagos', pagos.length]
    ];
    
    const ws_resumen = XLSX.utils.aoa_to_sheet(resumen_data);
    XLSX.utils.book_append_sheet(wb, ws_resumen, 'Resumen');
    
    // HOJA 2: Detalle de Anticipos
    const anticipos_data = [
      ['ANTICIPOS DETALLADOS'],
      ['Concepto', 'Cliente', 'Contrato', 'Solicitante', 'Monto Total', 'Total Pagado', 'Saldo', 'Estado', 'Fecha Solicitud']
    ];
    
    anticipos.forEach(anticipo => {
      const pagosAnticipo = pagos.filter(p => p.anticipo_id === anticipo.id);
      const totalPagadoAnticipo = pagosAnticipo.reduce((sum, p) => sum + parseFloat(p.monto), 0);
      const montoTotal = parseFloat(anticipo.monto_total_trabajo || anticipo.monto);
      const saldo = montoTotal - totalPagadoAnticipo;
      
      let clienteInfo = 'N/A';
      let contratoInfo = 'N/A';
      
      if (anticipo.cobertura?.contrato_id) {
        const contrato = contratos.find(c => c.id === anticipo.cobertura.contrato_id);
        if (contrato) {
          contratoInfo = contrato.numero_contrato;
          const cliente = clientes.find(c => c.id === contrato.cliente_id);
          if (cliente) {
            clienteInfo = cliente.nombre_comercial;
          }
        }
      }
      
      anticipos_data.push([
        anticipo.concepto,
        clienteInfo,
        contratoInfo,
        anticipo.solicitante?.nombre_completo || 'N/A',
        montoTotal,
        totalPagadoAnticipo,
        saldo,
        anticipo.estado,
        formatDate(anticipo.fecha_solicitud)
      ]);
    });
    
    const ws_anticipos = XLSX.utils.aoa_to_sheet(anticipos_data);
    XLSX.utils.book_append_sheet(wb, ws_anticipos, 'Anticipos');
    
    // HOJA 3: Detalle de Pagos
    const pagos_data = [
      ['PAGOS DETALLADOS'],
      ['Fecha', 'Beneficiario', 'Concepto', 'Monto', 'Método', 'Anticipo', 'Estado']
    ];
    
    pagos.forEach(pago => {
      const anticipo = anticipos.find(a => a.id === pago.anticipo_id);
      
      pagos_data.push([
        formatDate(pago.fecha_pago),
        pago.beneficiario,
        pago.concepto,
        parseFloat(pago.monto),
        pago.metodo_pago,
        anticipo ? anticipo.concepto : 'N/A',
        pago.estado
      ]);
    });
    
    const ws_pagos = XLSX.utils.aoa_to_sheet(pagos_data);
    XLSX.utils.book_append_sheet(wb, ws_pagos, 'Pagos');
    
    // HOJA 4: Pagos por Anticipo (Detalle completo)
    const detalle_data = [
      ['DETALLE: PAGOS POR ANTICIPO'],
      []
    ];
    
    anticipos.forEach(anticipo => {
      const pagosAnticipo = pagos.filter(p => p.anticipo_id === anticipo.id);
      
      detalle_data.push([`ANTICIPO: ${anticipo.concepto}`]);
      detalle_data.push(['', 'Fecha', 'Método', 'Monto', 'Estado']);
      
      pagosAnticipo.forEach((pago, idx) => {
        detalle_data.push([
          idx === 0 ? 'Anticipo Inicial' : `Pago #${idx}`,
          formatDate(pago.fecha_pago),
          pago.metodo_pago,
          parseFloat(pago.monto),
          pago.estado
        ]);
      });
      
      detalle_data.push([]);
    });
    
    const ws_detalle = XLSX.utils.aoa_to_sheet(detalle_data);
    XLSX.utils.book_append_sheet(wb, ws_detalle, 'Detalle Pagos');
    
    XLSX.writeFile(wb, `Reporte_Finanzas_Completo_${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  // REPORTE INDIVIDUAL DE ANTICIPO EN EXCEL
  anticipoIndividual: (anticipo, pagos, clientes, contratos) => {
    const wb = XLSX.utils.book_new();
    
    const montoTotal = parseFloat(anticipo.monto_total_trabajo || anticipo.monto);
    const totalPagado = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    const saldoPendiente = montoTotal - totalPagado;
    
    // Buscar información del cliente
    let clienteInfo = 'N/A';
    let contratoInfo = 'N/A';
    
    if (anticipo.cobertura_id && anticipo.cobertura) {
      const cobertura = anticipo.cobertura;
      if (cobertura.contrato_id) {
        const contrato = contratos.find(c => c.id === cobertura.contrato_id);
        if (contrato) {
          contratoInfo = contrato.numero_contrato;
          const cliente = clientes.find(c => c.id === contrato.cliente_id);
          if (cliente) {
            clienteInfo = cliente.nombre_comercial;
          }
        }
      }
    }
    
    const ws_data = [
      ['UMÁN TV - ESTADO DE CUENTA'],
      [`Fecha: ${new Date().toLocaleDateString('es-MX')}`],
      [],
      ['INFORMACIÓN DEL CLIENTE'],
      ['Cliente', clienteInfo],
      ['Contrato', contratoInfo],
      [],
      ['DESCRIPCIÓN DEL TRABAJO'],
      ['Concepto', anticipo.concepto],
      ['Fecha de Solicitud', formatDate(anticipo.fecha_solicitud)],
      ['Solicitante', anticipo.solicitante?.nombre_completo || 'N/A'],
      ['Estado', anticipo.estado],
      [],
      ['RESUMEN FINANCIERO'],
      ['Monto Total del Trabajo', montoTotal],
      ['Total Pagado', totalPagado],
      ['Saldo Pendiente', saldoPendiente],
      [],
      ['DETALLE DE PAGOS'],
      ['Tipo', 'Fecha', 'Método', 'Referencia', 'Monto']
    ];
    
    pagos.forEach((pago, idx) => {
      ws_data.push([
        idx === 0 ? 'Anticipo Inicial' : `Pago #${idx}`,
        formatDate(pago.fecha_pago),
        pago.metodo_pago,
        pago.referencia || 'N/A',
        parseFloat(pago.monto)
      ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(ws_data);
    XLSX.utils.book_append_sheet(wb, ws, 'Estado de Cuenta');
    
    XLSX.writeFile(wb, `Anticipo_${anticipo.id}_${clienteInfo.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`);
  }
};

export default { generarPDF, generarExcel };