import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

export type Product = {
  id: number;
  name: string;
  price: number;
};

export type Target = {
  id: number;
  productId: number;
  targetQuantity: number;
  targetValue: number;
  product: Product;
  createdAt: string;
};

export type Sale = {
  id: number;
  productId: number;
  date: string;
  quantity: number;
  unitPrice: number;
  saleValue: number;
  product: Product;
};

export type Cost = {
  id: number;
  date: string;
  fixedCost: number;
  variableCost: number;
  totalCost: number;
};

export type FinanceSummary = {
  totalSales: number;
  totalCost: number;
  totalProfit: number;
};

export type ReportResponse = {
  totals: FinanceSummary;
  lineSeries: { date: string; sales: number }[];
  profitBars: { productId: number; productName: string; profit: number }[];
};

