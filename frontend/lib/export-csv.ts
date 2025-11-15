/**
 * Export data to CSV file
 */

interface Transaction {
  id: string;
  recipient: string;
  amount: string;
  asset: string;
  status: string;
  date: Date;
  txHash?: string;
  note?: string;
  label?: string;
}

export function exportTransactionsToCSV(transactions: Transaction[], filename = 'transactions.csv') {
  // Define CSV headers
  const headers = [
    'Transaction ID',
    'Date',
    'Time',
    'Recipient Address',
    'Amount',
    'Asset',
    'Status',
    'Transaction Hash',
    'Label',
    'Note',
  ];

  // Convert transactions to CSV rows
  const rows = transactions.map(tx => [
    tx.id,
    tx.date.toLocaleDateString(),
    tx.date.toLocaleTimeString(),
    tx.recipient,
    tx.amount,
    tx.asset,
    tx.status,
    tx.txHash || '',
    tx.label || '',
    tx.note || '',
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportContactsToCSV(contacts: any[], filename = 'contacts.csv') {
  const headers = ['Name', 'Address', 'Note', 'Favorite'];
  
  const rows = contacts.map(contact => [
    contact.name,
    contact.address,
    contact.note || '',
    contact.favorite ? 'Yes' : 'No',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportTemplatesTo CSV(templates: any[], filename = 'payment-templates.csv') {
  const headers = ['Template Name', 'Recipient Address', 'Amount', 'Asset', 'Note', 'Favorite'];
  
  const rows = templates.map(template => [
    template.name,
    template.recipient,
    template.amount,
    template.asset,
    template.note || '',
    template.favorite ? 'Yes' : 'No',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
