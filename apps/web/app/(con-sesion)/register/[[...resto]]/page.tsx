import RegistroCliente from "./registro-cliente";

export function generateStaticParams() {
  return [{ resto: [] }];
}

export default function RegistroPage() {
  return <RegistroCliente />;
}
