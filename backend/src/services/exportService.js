const ExcelJS = require('exceljs');
const { ANOMALY_TYPES } = require('../utils/constants');

class ExportService {
  async generateExcel(records) {
    const wb    = new ExcelJS.Workbook();
    wb.creator  = 'E-Bill Analytics Dashboard';
    wb.created  = new Date();
    const sheet = wb.addWorksheet('Anomaly Flags');

    const hFill = { type:'pattern', pattern:'solid', fgColor:{ argb:'FF1E293B' } };
    const hFont = { bold:true, color:{ argb:'FFFFFFFF' }, name:'Calibri', size:10 };

    sheet.columns = [
      { header:'Customer ID',      key:'cust_id',       width:16 },
      { header:'B.P. No.',         key:'bp_no',         width:14 },
      { header:'Name',             key:'cust_name',     width:24 },
      { header:'Contract Acc',     key:'contract_acc',  width:18 },
      { header:'Mobile No.',       key:'mobileno',      width:18 },
      { header:'Email ID',         key:'email_id',      width:28 },
      { header:'Anomaly Type',     key:'anomaly_type',  width:24 },
      { header:'Severity',         key:'severity',      width:12 },
      { header:'Anomaly Detail',   key:'anomaly_detail',width:42 },
      { header:'Bill Month',       key:'bill_mon',      width:14 },
      { header:'Cycle',            key:'cycle',         width:8  },
      { header:'Division',         key:'division',      width:16 },
      { header:'WA Status',        key:'wa_status',     width:14 },
      { header:'Email Status',     key:'email_status',  width:14 },
      { header:'SMS Status',       key:'sms_status',    width:12 },
      { header:'WA Error',         key:'wa_error',      width:32 },
      { header:'Detected At',      key:'detected_at',   width:22 },
    ];

    const hr = sheet.getRow(1);
    hr.eachCell(c => { c.fill=hFill; c.font=hFont; c.alignment={ horizontal:'center', vertical:'middle' }; });
    hr.height = 22;

    const sevBg = { CRITICAL:'FFFEF2F2', HIGH:'FFFFF7ED', MEDIUM:'FFFFFBEB', LOW:'FFF0FDF4' };

    records.forEach(flag => {
      const bd = flag.billDelivery || {};
      const row = sheet.addRow({
        cust_id:      bd.cust_id      || flag.cust_id,
        bp_no:        bd.bp_no        || '',
        cust_name:    bd.cust_name    || '',
        contract_acc: bd.contract_acc || flag.contract_acc,
        mobileno:     bd.mobileno     || '',
        email_id:     bd.email_id     || '',
        anomaly_type: (flag.anomalyType||'').replace(/_/g,' '),
        severity:     flag.severity,
        anomaly_detail: flag.anomalyDetail || '',
        bill_mon:     bd.bill_mon     || flag.bill_mon,
        cycle:        bd.cycle        || flag.cycle,
        division:     bd.division     || '',
        wa_status:    bd.ebill_delivery_status  || '',
        email_status: bd.ebill_email_del_status || '',
        sms_status:   bd.ebill_sms_del_status   || '',
        wa_error:     bd.ebill_err_msg          || '',
        detected_at:  flag.detectedAt ? new Date(flag.detectedAt).toISOString() : '',
      });
      const bg = sevBg[flag.severity] || 'FFFFFFFF';
      row.eachCell(c => { c.fill={ type:'pattern', pattern:'solid', fgColor:{ argb:bg } }; });
      row.getCell('severity').font = { bold:true };
    });

    sheet.autoFilter = { from:'A1', to:'Q1' };
    sheet.views = [{ state:'frozen', ySplit:1 }];

    // Summary sheet
    const ss = wb.addWorksheet('Summary');
    ss.addRow(['Export Date', new Date().toISOString()]);
    ss.addRow(['Total Flagged', records.length]);
    ss.addRow([]);
    ss.addRow(['Anomaly Type','Count']);
    const counts = records.reduce((a,r)=>{ a[r.anomalyType]=(a[r.anomalyType]||0)+1; return a; },{});
    Object.entries(counts).forEach(([t,c]) => ss.addRow([t.replace(/_/g,' '), c]));

    return wb.xlsx.writeBuffer();
  }

  generateCSV(records) {
    const headers = ['cust_id','bp_no','cust_name','contract_acc','mobileno','email_id',
      'anomaly_type','severity','anomaly_detail','bill_mon','cycle','division',
      'wa_status','email_status','sms_status','wa_error','detected_at'];

    const esc = v => {
      if (v==null) return '';
      const s = String(v);
      return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g,'""')}"` : s;
    };

    const rows = records.map(flag => {
      const bd = flag.billDelivery || {};
      return [
        bd.cust_id||flag.cust_id, bd.bp_no||'', bd.cust_name||'', bd.contract_acc||flag.contract_acc,
        bd.mobileno||'', bd.email_id||'', flag.anomalyType, flag.severity, flag.anomalyDetail||'',
        bd.bill_mon||flag.bill_mon, bd.cycle||flag.cycle, bd.division||'',
        bd.ebill_delivery_status||'', bd.ebill_email_del_status||'', bd.ebill_sms_del_status||'',
        bd.ebill_err_msg||'', flag.detectedAt ? new Date(flag.detectedAt).toISOString() : '',
      ].map(esc).join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  }
}

module.exports = { ExportService };
