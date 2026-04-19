const currency = (value) => `₹${Number(value || 0).toLocaleString('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})}`;

function parseLineItems(invoice) {
  try {
    const items = JSON.parse(invoice.line_items_json || '[]');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function buildLineItemsText(invoice) {
  const items = parseLineItems(invoice);
  if (!items.length) {
    return 'Line items unavailable.';
  }

  return items
    .map((item, index) => {
      const quantity = Number(item.quantity || 0);
      const unitPrice = Number(item.unit_price || 0);
      const amount = quantity * unitPrice;
      return `${index + 1}. ${item.description || 'Service'} | Qty: ${quantity} | Rate: ${currency(unitPrice)} | Amount: ${currency(amount)}`;
    })
    .join('\n');
}

function buildMailtoUrl({ to, subject, body }) {
  const params = new URLSearchParams({ subject, body });
  return `mailto:${encodeURIComponent(to || '')}?${params.toString()}`;
}

export function openMailApp(draft) {
  window.location.href = buildMailtoUrl(draft);
}

export function buildInvoiceEmailDraft(invoice, profile) {
  const senderName = profile?.name || '2ASK Ledger';
  const paymentDetails = profile?.bank_name
    ? [
        '',
        'Payment details:',
        `Bank: ${profile.bank_name}`,
        `Account Number: ${profile.bank_account_number || 'N/A'}`,
        `IFSC: ${profile.bank_ifsc || 'N/A'}`,
      ].join('\n')
    : '';

  const body = [
    `Hi ${invoice.client_name || 'there'},`,
    '',
    `Please find invoice ${invoice.invoice_number} below.`,
    'The PDF invoice has been downloaded so you can attach it from your email app if needed.',
    '',
    `Invoice Number: ${invoice.invoice_number}`,
    `Issue Date: ${invoice.issue_date}`,
    `Due Date: ${invoice.due_date}`,
    `Subtotal: ${currency(invoice.subtotal)}`,
    `GST (${Number(invoice.gst_percent || 0)}%): ${currency(invoice.gst_amount)}`,
    `Total Due: ${currency(invoice.total_amount)}`,
    '',
    'Line items:',
    buildLineItemsText(invoice),
    paymentDetails,
    '',
    'Thanks,',
    senderName,
  ].join('\n');

  return {
    to: invoice.client_email || '',
    subject: `Invoice ${invoice.invoice_number} from ${senderName}`,
    body,
  };
}

export function buildReminderEmailDraft(invoice, profile, isOverdue) {
  const senderName = profile?.name || '2ASK Ledger';
  const days = Math.abs(
    Math.round((new Date(invoice.due_date) - new Date(new Date().setHours(0, 0, 0, 0))) / 86400000)
  );
  const timingLine = isOverdue
    ? `This invoice is ${days} day${days === 1 ? '' : 's'} overdue.`
    : `This invoice is due in ${days} day${days === 1 ? '' : 's'}.`;

  const body = [
    `Hi ${invoice.client_name || 'there'},`,
    '',
    timingLine,
    `This is a reminder for invoice ${invoice.invoice_number} for ${currency(invoice.total_amount)}.`,
    '',
    `Invoice Number: ${invoice.invoice_number}`,
    `Due Date: ${invoice.due_date}`,
    `Amount Due: ${currency(invoice.total_amount)}`,
    '',
    'Thanks,',
    senderName,
  ].join('\n');

  return {
    to: invoice.client_email || '',
    subject: isOverdue
      ? `Payment overdue: Invoice ${invoice.invoice_number}`
      : `Payment reminder: Invoice ${invoice.invoice_number}`,
    body,
  };
}
