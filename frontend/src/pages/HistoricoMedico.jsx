import React, { useState } from 'react';
import { obterRelatorio, downloadRelatorio } from '../services/relatorio';

const Relatorio = () => {
  const [relatorio, setRelatorio] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGerarRelatorio = async () => {
    setLoading(true);
    try {
      const data = await obterRelatorio();
      setRelatorio(data.data); // seu JSON está dentro de data.data
    } catch (err) {
      console.error(err);
      alert('Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <button onClick={handleGerarRelatorio} disabled={loading}>
        {loading ? 'Gerando...' : 'Gerar Relatório'}
      </button>
      <button onClick={downloadRelatorio} className="ml-2">
        Baixar CSV
      </button>

      {relatorio && (
        <pre className="mt-4 bg-gray-100 p-4 rounded">
          {JSON.stringify(relatorio, null, 2)}
        </pre>
      )}
    </div>
  );
};

export default Relatorio;
