// services/relatorio.js
import { api } from "../api"

export async function obterRelatorio() {
  const { data } = await api.get('/relatorio')
  return data
}

export async function downloadRelatorio() {
  const response = await api.get('/relatorio/download', {
    responseType: 'blob' // importante para baixar arquivo
  });

  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `relatorio_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}
