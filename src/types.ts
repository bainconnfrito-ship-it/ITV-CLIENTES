export type CustomerStatus = 'active' | 'to-pay' | 'deleted';

export interface Customer {
  id?: string;
  name: string;
  usuario: string;
  senha: string;
  valor: number;
  dataExpiracao: string; // ISO format or YYYY-MM-DD
  servidor: string;
  url: string;
  numeroCelular: string;
  observacoes: string;
  status: CustomerStatus;
  createdAt?: any;
  updatedAt?: any;
}

export interface AppConfig {
  billingMessage: string;
  panel1: string;
  panel2: string;
  panel3: string;
  isAdminUnlocked: boolean;
}
