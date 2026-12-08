import { Lang } from './i18n.service';

const EXACT_FA: Record<string, string> = {
  'One or more validation errors occurred.': 'برخی از اطلاعات واردشده معتبر نیست.',
  'Domain validation failed.': 'اعتبارسنجی انجام نشد.',
  'Authentication failed.': 'ورود ناموفق بود.',
  'Invalid username or password.': 'نام کاربری یا رمز عبور اشتباه است.',
  'Authentication required.': 'برای ادامه باید وارد شوید.',
  'Resource not found.': 'مورد درخواستی پیدا نشد.',
  'Concurrency conflict.': 'این اطلاعات هم‌زمان تغییر کرده است. دوباره تلاش کنید.',
  'A concurrent database update was detected.':
    'این اطلاعات هم‌زمان تغییر کرده است. دوباره تلاش کنید.',
  'Resource conflict.': 'اطلاعات با یک مورد موجود تداخل دارد.',
  'An unexpected error occurred.': 'خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.',

  'A category with the same name and type already exists.':
    'دسته‌بندی‌ای با همین نام و نوع از قبل وجود دارد.',
  'Account cannot be deleted because it has financial records.':
    'این حساب سابقهٔ مالی دارد و قابل حذف نیست.',
  'Category cannot be deleted because it has financial records.':
    'این دسته‌بندی سابقهٔ مالی دارد و قابل حذف نیست.',
  'Default categories cannot be deleted.': 'دسته‌بندی‌های پیش‌فرض قابل حذف نیستند.',
  'Account not found.': 'حساب پیدا نشد.',
  'Category not found.': 'دسته‌بندی پیدا نشد.',
  'Transaction not found.': 'تراکنش پیدا نشد.',
  'Source account not found.': 'حساب مبدأ پیدا نشد.',
  'Destination account not found.': 'حساب مقصد پیدا نشد.',
  'Refresh token was not found.': 'نشست شما پیدا نشد. دوباره وارد شوید.',

  'Account name cannot exceed 100 characters.': 'نام حساب نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.',
  'Account name cannot be empty.': 'نام حساب نباید خالی باشد.',
  'Invalid account type.': 'نوع حساب معتبر نیست.',
  'Invalid category type.': 'نوع دسته‌بندی معتبر نیست.',
  'Invalid transaction type.': 'نوع تراکنش معتبر نیست.',
  'Invalid recurring frequency.': 'تناوب تکرار معتبر نیست.',
  'Category name cannot be empty.': 'نام دسته‌بندی نباید خالی باشد.',
  'Category name cannot exceed 100 characters.':
    'نام دسته‌بندی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.',
  'Description cannot exceed 500 characters.': 'توضیحات نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد.',

  'Opening balance cannot be negative.': 'موجودی اولیه نمی‌تواند منفی باشد.',
  'Opening balance cannot exceed credit limit.': 'موجودی اولیه نمی‌تواند از سقف اعتبار بیشتر باشد.',
  'Opening balance cannot exceed the credit limit for credit card accounts.':
    'موجودی اولیهٔ کارت اعتباری نمی‌تواند از سقف اعتبار بیشتر باشد.',
  'Credit limit is required for credit card accounts.':
    'برای کارت اعتباری باید سقف اعتبار وارد شود.',
  'Credit limit must be provided for credit card accounts.':
    'برای کارت اعتباری باید سقف اعتبار وارد شود.',
  'Credit limit is only allowed for credit card accounts.':
    'سقف اعتبار فقط برای کارت اعتباری مجاز است.',
  'creditLimit should only be  provided for credit card accounts.':
    'سقف اعتبار فقط برای کارت اعتباری مجاز است.',
  'Credit limit can only be updated for credit card accounts.':
    'سقف اعتبار فقط برای کارت اعتباری قابل تغییر است.',
  'Credit limit must be greater than zero.': 'سقف اعتبار باید بیشتر از صفر باشد.',
  'Credit limit must be positive.': 'سقف اعتبار باید مثبت باشد.',
  'Credit limit must be a positive value for credit card accounts.':
    'سقف اعتبار کارت اعتباری باید مثبت باشد.',
  'Credit limit cannot be lower than the outstanding balance.':
    'سقف اعتبار نمی‌تواند کمتر از مبلغ بدهی فعلی باشد.',
  'Credit limit currency must match account currency.':
    'واحد پول سقف اعتبار باید با واحد پول حساب یکی باشد.',
  'Credit limit must have the same currency as the opening balance.':
    'واحد پول سقف اعتبار باید با موجودی اولیه یکی باشد.',

  'Insufficient funds for this withdrawal.': 'موجودی حساب برای این برداشت کافی نیست.',
  'Withdrawal amount must be greater than zero.': 'مبلغ برداشت باید بیشتر از صفر باشد.',
  'Withdrawal currency must match the account currency.':
    'واحد پول برداشت باید با واحد پول حساب یکی باشد.',
  'Withdrawals are not supported for this account type': 'برداشت از این نوع حساب پشتیبانی نمی‌شود.',
  'Deposit amount must be greater than zero.': 'مبلغ واریز باید بیشتر از صفر باشد.',
  'Deposit currency must match the account currency.':
    'واحد پول واریز باید با واحد پول حساب یکی باشد.',
  'Deposits are not supported for this account type.': 'واریز به این نوع حساب پشتیبانی نمی‌شود.',
  'Payment amount must be greater than zero.': 'مبلغ پرداخت باید بیشتر از صفر باشد.',
  'Payment amount exceeds the outstanding balance.': 'مبلغ پرداخت از بدهی فعلی بیشتر است.',
  'Payment currency must match the account currency.':
    'واحد پول پرداخت باید با واحد پول حساب یکی باشد.',
  'Payments are only allowed for credit card accounts.':
    'پرداخت فقط برای حساب کارت اعتباری مجاز است.',
  'Purchase amount must be greater than zero.': 'مبلغ خرید باید بیشتر از صفر باشد.',
  'Purchase amount exceeds the credit limit.': 'مبلغ خرید از سقف اعتبار کارت بیشتر است.',
  'Purchase currency must match the account currency.':
    'واحد پول خرید باید با واحد پول حساب یکی باشد.',
  'Purchases are only allowed for credit card accounts.':
    'خرید فقط برای حساب کارت اعتباری مجاز است.',

  'Amount must be greater than zero.': 'مبلغ باید بیشتر از صفر باشد.',
  'Amount cannot have more than two decimal places.':
    'مبلغ نمی‌تواند بیش از دو رقم اعشار داشته باشد.',
  'Money amount cannot have more than two decimal places.':
    'مبلغ نمی‌تواند بیش از دو رقم اعشار داشته باشد.',
  'Money amount cannot be negative.': 'مبلغ نمی‌تواند منفی باشد.',
  'Money amount exceeds the maximum supported value.': 'مبلغ از بیشینهٔ مجاز بیشتر است.',
  'Cannot perform an operation with different currencies.':
    'عملیات روی واحدهای پول متفاوت امکان‌پذیر نیست.',
  'only USD currency is supported in this version.':
    'در این نسخه فقط واحد پول دلار آمریکا (USD) پشتیبانی می‌شود.',
  'At least one account must be provided.': 'حداقل یک حساب باید انتخاب شود.',
  'Category ID cannot be empty.': 'دسته‌بندی باید انتخاب شود.',
  'Category type does not match the transaction type.': 'نوع دسته‌بندی با نوع تراکنش هم‌خوان نیست.',
  'Expense transactions require a category.': 'برای هزینه باید دسته‌بندی انتخاب شود.',
  'Income transactions require a category.': 'برای درآمد باید دسته‌بندی انتخاب شود.',
  'Transfer transactions cannot have a category.': 'انتقال نمی‌تواند دسته‌بندی داشته باشد.',
  'Expense transactions require a source account and no destination account.':
    'هزینه فقط به حساب مبدأ نیاز دارد و حساب مقصد نباید انتخاب شود.',
  'Income transactions require a destination account and no source account.':
    'درآمد فقط به حساب مقصد نیاز دارد و حساب مبدأ نباید انتخاب شود.',
  'Transfer transactions require both source and destination accounts.':
    'انتقال به حساب مبدأ و حساب مقصد هر دو نیاز دارد.',
  'Source and destination account IDs cannot be the same.':
    'حساب مبدأ و مقصد نمی‌توانند یکی باشند.',
  'This transaction does not have a source account.': 'این تراکنش حساب مبدأ ندارد.',
  'This transaction does not have a destination account.': 'این تراکنش حساب مقصد ندارد.',
  'Transaction date cannot be in the future.': 'تاریخ تراکنش نمی‌تواند در آینده باشد.',
  'To date must not be earlier than from date.': 'تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.',

  'The recurring transaction schedule has ended.':
    'زمان‌بندی تراکنش تکرارشونده به پایان رسیده است.',
  'Transaction name cannot exceed 100 characters.':
    'نام تراکنش نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.',
  'Start date cannot be in the past.': 'تاریخ شروع نمی‌تواند در گذشته باشد.',
  'Start date must be before end date.': 'تاریخ شروع باید قبل از تاریخ پایان باشد.',
  'End date cannot be before the start date.': 'تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.',
  'Next occurrence date cannot be before the start date.':
    'تاریخ تکرار بعدی نمی‌تواند قبل از تاریخ شروع باشد.',
  'Next occurrence date cannot be after the end date.':
    'تاریخ تکرار بعدی نمی‌تواند بعد از تاریخ پایان باشد.',
  'Amount must be a positive value.': 'مبلغ باید مثبت باشد.',

  'Goal name can not exceed 100 characters .': 'نام هدف نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.',
  'Target amount must be greater than zero.': 'مبلغ هدف باید بیشتر از صفر باشد.',
  'Target date must be in the future.': 'تاریخ هدف باید در آینده باشد.',
  'Financial goal currency in this version is only USD .':
    'در این نسخه واحد پول هدف مالی فقط دلار آمریکا (USD) است.',
  'Financial goal is already archived.': 'این هدف مالی قبلاً بایگانی شده است.',
  'Cannot update an archived financial goal !': 'هدف مالی بایگانی‌شده قابل ویرایش نیست.',
  'Cannot add a contribution to an archived goal.': 'به هدف بایگانی‌شده نمی‌توان مبلغی اضافه کرد.',
  'Cannot archive the financial goal with remaining allocated amount.':
    'تا زمانی که مبلغ تخصیص‌یافته باقی است، هدف قابل بایگانی نیست.',
  'FinancialGoal was not founded .': 'هدف مالی پیدا نشد.',
  'This contribution already exists in this financial goal.':
    'این مشارکت قبلاً در این هدف مالی ثبت شده است.',
  'This contribution belongs to another financial goal.': 'این مشارکت به هدف مالی دیگری تعلق دارد.',
  'Contribution amount must be greater than zero.': 'مبلغ مشارکت باید بیشتر از صفر باشد.',
  'Contribution amount must be in USD.': 'مبلغ مشارکت باید به دلار آمریکا (USD) باشد.',
  'Contribution date cannot be in the future.': 'تاریخ مشارکت نمی‌تواند در آینده باشد.',
  'Release amount must be greater than zero.': 'مبلغ آزادسازی باید بیشتر از صفر باشد.',
  'The release amount must be greater than zero.': 'مبلغ آزادسازی باید بیشتر از صفر باشد.',
  'Release amount must be in USD.': 'مبلغ آزادسازی باید به دلار آمریکا (USD) باشد.',
  'Release date cannot be in the future.': 'تاریخ آزادسازی نمی‌تواند در آینده باشد.',
  'The release date cannot be in the future.': 'تاریخ آزادسازی نمی‌تواند در آینده باشد.',
  'The release date cannot be earlier than the contribution date.':
    'تاریخ آزادسازی نمی‌تواند قبل از تاریخ مشارکت باشد.',
  'The release amount exceeds the remaining contribution amount.':
    'مبلغ آزادسازی از مبلغ باقی‌ماندهٔ مشارکت بیشتر است.',
  'The release amount currency does not match the contribution amount currency.':
    'واحد پول آزادسازی با واحد پول مشارکت هم‌خوان نیست.',
  'The release does not belong to this contribution.': 'این آزادسازی به این مشارکت تعلق ندارد.',
  'This release has already been added to the contribution.':
    'این آزادسازی قبلاً به مشارکت اضافه شده است.',
  'User  was not found .': 'کاربر پیدا نشد.',
  'User not found !': 'کاربر پیدا نشد.',
  'From date must bee less than or equal to date':
    'تاریخ شروع باید قبل از تاریخ پایان باشد یا با آن برابر باشد.',
  'User was not found .': 'کاربر پیدا نشد.',
  'User was not found.': 'کاربر پیدا نشد.',
  'User not found.': 'کاربر پیدا نشد.',
  'user Not Found .': 'کاربر پیدا نشد.',
  'Goal was not found!': 'هدف مالی پیدا نشد.',
  'Financial goal not found !': 'هدف مالی پیدا نشد.',
  'Financial goal not found .': 'هدف مالی پیدا نشد.',
  'Financial goal was not found': 'هدف مالی پیدا نشد.',
  'Account was not found !': 'حساب پیدا نشد.',
  'source account was not found': 'حساب مبدأ پیدا نشد.',
  'Goal Contribution not gound .': 'مشارکت هدف پیدا نشد.',
  'Release not found .': 'آزادسازی پیدا نشد.',
  'Goal contribution account not found': 'حساب نگه‌دارندهٔ مشارکت پیدا نشد.',
  'Original funding account not found': 'حساب مبدأ اولیه پیدا نشد.',
  'Original contribution transaction  not found .': 'تراکنش اولیهٔ مشارکت پیدا نشد.',
  'Original contribution transaction not found .': 'تراکنش اولیهٔ مشارکت پیدا نشد.',
  'Original contribution transaction is not a valid transfer.':
    'تراکنش اولیهٔ مشارکت یک انتقال معتبر نیست.',
  'Financial goal Id is required.': 'شناسهٔ هدف مالی لازم است.',
  'Account Id is required .': 'حساب باید انتخاب شود.',
  'Goal contribution ID is required.': 'شناسهٔ مشارکت لازم است.',
  'Source Account Id can not be empty': 'حساب مبدأ نباید خالی باشد.',
  'Source account and destination account can not be the same':
    'حساب مبدأ و حساب نگه‌دارندهٔ پول نمی‌توانند یکی باشند.',
  'Contribution must be greather than zero.': 'مبلغ باید بیشتر از صفر باشد.',
  'Release Amount must be greather than zero': 'مبلغ آزادسازی باید بیشتر از صفر باشد.',
  'Contribution amount exceeds the remaining goal target amount':
    'مبلغ از باقی‌ماندهٔ مبلغ هدف بیشتر است.',
  'Contribution currency must match the financial goal currency':
    'واحد پول مشارکت باید با واحد پول هدف یکی باشد.',
  'Can not delete a financial goal with remaining contribution money':
    'تا زمانی که پول اختصاص‌یافته باقی است، هدف قابل حذف نیست.',
  'The specific time zone is invalid!': 'منطقهٔ زمانی معتبر نیست.',
  'The specific time zone is not supported!': 'این منطقهٔ زمانی پشتیبانی نمی‌شود.',
  'Time  zone Id can not be empty!': 'منطقهٔ زمانی نباید خالی باشد.',
  'User was not founded': 'کاربر پیدا نشد.',
};

const PROPERTIES_FA: Record<string, string> = {
  'Account Name': 'نام حساب',
  'Account Type': 'نوع حساب',
  'Account Id': 'حساب',
  'Opening Balance': 'موجودی اولیه',
  'Credit Limit': 'سقف اعتبار',
  'Category Name': 'نام دسته‌بندی',
  'Category Type': 'نوع دسته‌بندی',
  'Category Id': 'دسته‌بندی',
  Description: 'توضیحات',
  Amount: 'مبلغ',
  'Transaction Type': 'نوع تراکنش',
  'Transaction Date': 'تاریخ تراکنش',
  'Source Account Id': 'حساب مبدأ',
  'Destination Account Id': 'حساب مقصد',
  'User Name': 'نام کاربری',
  Password: 'رمز عبور',
  'First Name': 'نام',
  'Last Name': 'نام خانوادگی',
  'Page Number': 'شماره صفحه',
  'Page Size': 'تعداد در صفحه',
  'From Date': 'تاریخ شروع',
  'To Date': 'تاریخ پایان',
  Type: 'نوع',
};

const ROLES_FA: Record<string, string> = { Source: 'مبدأ', Destination: 'مقصد' };

function property(name: string): string {
  return PROPERTIES_FA[name] ?? name;
}

function digits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
}

const PATTERNS: [RegExp, (match: RegExpMatchArray) => string][] = [
  [/^'(.+)' must not be empty\.$/, (m) => `${property(m[1])} نباید خالی باشد.`],
  [
    /^The length of '(.+)' must be at least (\d+) characters\. You entered (\d+) characters\.$/,
    (m) => `${property(m[1])} باید حداقل ${digits(m[2])} کاراکتر باشد.`,
  ],
  [
    /^The length of '(.+)' must be (\d+) characters or fewer\. You entered (\d+) characters\.$/,
    (m) => `${property(m[1])} نمی‌تواند بیشتر از ${digits(m[2])} کاراکتر باشد.`,
  ],
  [
    /^'(.+)' must be greater than or equal to '(.+)'\.$/,
    (m) => `${property(m[1])} باید بزرگ‌تر یا مساوی ${digits(m[2])} باشد.`,
  ],
  [
    /^'(.+)' must be greater than '(.+)'\.$/,
    (m) => `${property(m[1])} باید بزرگ‌تر از ${digits(m[2])} باشد.`,
  ],
  [
    /^'(.+)' must be less than or equal to '(.+)'\.$/,
    (m) => `${property(m[1])} باید کوچک‌تر یا مساوی ${digits(m[2])} باشد.`,
  ],
  [
    /^'(.+)' must be between (.+) and (.+)\. You entered (.+)\.$/,
    (m) => `${property(m[1])} باید بین ${digits(m[2])} و ${digits(m[3])} باشد.`,
  ],
  [/^'(.+)' is not in the correct format\.$/, (m) => `قالب ${property(m[1])} درست نیست.`],
  [
    /^(Source|Destination) account does not match the transaction\.$/,
    (m) => `حساب ${ROLES_FA[m[1]]} با این تراکنش هم‌خوان نیست.`,
  ],
  [
    /^(Source|Destination) account must belong to the transaction's user\.$/,
    (m) => `حساب ${ROLES_FA[m[1]]} باید متعلق به همین کاربر باشد.`,
  ],
  [
    /^(Source|Destination) account currency must match the transaction currency\.$/,
    (m) => `واحد پول حساب ${ROLES_FA[m[1]]} باید با واحد پول تراکنش یکی باشد.`,
  ],
];

export function translateApiMessage(message: string, lang: Lang): string {
  if (lang !== 'fa') {
    return message;
  }
  const trimmed = message.trim();
  const exact = EXACT_FA[trimmed];
  if (exact) {
    return exact;
  }
  for (const [pattern, build] of PATTERNS) {
    const match = trimmed.match(pattern);
    if (match) {
      return build(match);
    }
  }
  return message;
}
