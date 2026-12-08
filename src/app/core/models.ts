export type AccountType =
  | 'Cash'
  | 'Chequing'
  | 'Savings'
  | 'CreditCard'
  | 'DigitalWallet'
  | 'Investment'
  | 'Loan'
  | 'Other';

export type CategoryType = 'Income' | 'Expense';
export type TransactionType = 'Income' | 'Expense' | 'Transfer';

export interface Account {
  id: string;
  accountName: string;
  accountType: AccountType;
  balance: number;
  currencyCode: string;
  creditLimit: number | null;
  createdAtUtc: string;
}

export interface CreateAccountRequest {
  accountName: string;
  accountType: AccountType;
  openingBalance: number;
  creditLimit: number | null;
}

export interface UpdateAccountRequest {
  accountName: string;
  creditLimit: number | null;
}

export interface Category {
  id: string;
  categoryName: string;
  description: string | null;
  categoryType: CategoryType;
  isDefault: boolean;
  createdAtUtc: string;
  updatedAtUtc: string | null;
}

export interface CreateCategoryRequest {
  categoryName: string;
  categoryType: CategoryType;
  description: string | null;
}

export interface UpdateCategoryRequest {
  categoryName: string;
  description: string | null;
}

export interface Transaction {
  id: string;
  transactionType: TransactionType;
  sourceAccountId: string | null;
  destinationAccountId: string | null;
  categoryId: string | null;
  amount: number;
  currencyCode: string;
  description: string | null;
  transactionDate: string;
  createdAtUtc: string;
}

export interface CreateTransactionRequest {
  transactionType: TransactionType;
  sourceAccountId: string | null;
  destinationAccountId: string | null;
  categoryId: string | null;
  amount: number;
  description: string | null;
  transactionDate: string | null;
}

export interface TransactionFilter {
  pageNumber: number;
  pageSize: number;
  fromDate?: string;
  toDate?: string;
  categoryId?: string;
  type?: TransactionType;
}

export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface RegisterRequest {
  userName: string;
  password: string;
  firstName: string;
  lastName: string;
}

export const ACCOUNT_TYPES: AccountType[] = [
  'Cash',
  'Chequing',
  'Savings',
  'CreditCard',
  'DigitalWallet',
  'Investment',
  'Loan',
  'Other',
];

export const LIABILITY_TYPES: AccountType[] = ['CreditCard', 'Loan'];

export interface FinancialGoal {
  id: string;
  goalName: string;
  targetAmount: number;
  currencyCode: string;
  targetDate: string;
  totalSaved: number;
  remainingAmount: number;
  isArchived: boolean;
}

export interface SaveGoalRequest {
  goalName: string;
  targetAmount: number;
  currencyCode: string;
  targetDate: string;
}

export interface GoalRelease {
  id: string;
  financialGoalId: string;
  goalName: string;
  goalContributionId: string;
  releaseAmount: number;
  releaseDate: string;
  accountId: string;
  transactionId: string | null;
}

export interface GoalContribution {
  id: string;
  financialGoalId: string;
  amount: number;
  currency: string;
  contributionDate: string;
  accountId: string;
  transactionId: string | null;
  remainingAmount: number;
  release: GoalRelease[];
}

export interface ContributeRequest {
  financialGoalId: string;
  amount: number;
  contributionDate: string;
  accountId: string;
  sourceAccountId: string | null;
}

export interface ReleaseRequest {
  goalContributionId: string;
  releaseAmount: number;
  releaseDate: string;
}

export interface IncomeVsExpense {
  totalIncome: number;
  totalExpense: number;
  newBalance: number;
  currency: string;
}

interface ReportMoney {
  amount: number;
  currency: { code: string };
}

export interface MonthlySummary {
  month: number;
  result: {
    totalIncome: ReportMoney;
    totalExpense: ReportMoney;
    newBalance: number;
  };
}

/** The API sends the transaction type as a number: 1 for income and 2 for expense. */
export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  transactionType: number;
  totalAmount: number;
}
