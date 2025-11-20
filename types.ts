export interface Outcome {
  id: number;
  desc: string;
  quantity: number;
  proxyValue: number;
  duration: number;
  deadweight: number;
  attribution: number;
  dropOff: number;
}

export interface Stakeholder {
  id: number;
  name: string;
  outcomes: Outcome[];
}

export interface Project {
  name: string;
  investment: number;
  duration: number;
  discountRate: number;
}

export interface CalculationResult {
  totalPresentValue: number;
  sroiRatio: number;
  netValue: number;
  byStakeholder: { name: string; value: number }[];
}

export interface SelectOption {
  value: number;
  label: string;
  desc: string;
}