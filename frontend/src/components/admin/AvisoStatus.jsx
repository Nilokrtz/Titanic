function AvisoStatus({ status, mensagem }) {
  if (!mensagem) {
    return null;
  }

  const sucesso = status >= 200 && status < 300;

  return (
    <div
      className={
        sucesso
          ? 'flex items-center gap-3 border-[3px] border-[#7ee787] bg-[#102617] px-3 py-3'
          : 'flex items-center gap-3 border-[3px] border-[#e5484d] bg-[#2a1216] px-3 py-3'
      }
    >
      <span className="text-xs text-[#e8b964]">{status}</span>
      <span className="text-[10px] text-[#f5f0e6]">{mensagem}</span>
    </div>
  );
}

export default AvisoStatus;
