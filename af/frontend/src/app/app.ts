import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { SummaryCard } from './summary-card';
import { TransactionService, Transaction, TransactionInput } from './transaction.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, SummaryCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private api = inject(TransactionService);
  @ViewChild('transactionForm') transactionForm?: NgForm;
  @ViewChild('descriptionInput') descriptionInput?: ElementRef<HTMLInputElement>;

  readonly categories = [
    'Salário',
    'Freelance',
    'Alimentação',
    'Moradia',
    'Transporte',
    'Saúde',
    'Educação',
    'Lazer',
    'Outros',
  ];
  readonly categoryColors = [
    '#d9ead3',
    '#d9eaf7',
    '#fff2cc',
    '#eadcf3',
    '#d5efee',
    '#f7d9df',
    '#e7edc8',
    '#f8dfca',
    '#e4e4e4',
  ];
  readonly money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  transactions = signal<Transaction[]>([]);
  category = signal('');
  loading = signal(true);
  saving = signal(false);
  loadError = signal('');
  formError = signal('');
  message = signal('');
  editingId: string | null = null;
  draft = this.emptyDraft();

  filtered = computed(() =>
    this.transactions()
      .filter((t) => !this.category() || t.category === this.category())
      .sort((a, b) => b.date.localeCompare(a.date)),
  );
  income = computed(() => this.total('income'));
  expenses = computed(() => this.total('expense'));
  balance = computed(() => this.income() - this.expenses());

  constructor() {
    this.load();
  }

  private emptyDraft(): TransactionInput {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return { description: '', type: 'expense', category: 'Alimentação', date, amount: 0 };
  }

  private total(type: 'income' | 'expense') {
    return this.transactions()
      .filter((t) => t.type === type)
      .reduce((sum, t) => sum + Math.round(t.amount * 100), 0);
  }

  format(cents: number) {
    return this.money.format(cents / 100);
  }

  date(value: string) {
    return value.slice(0, 10).split('-').reverse().join('/');
  }

  categoryColor(name: string) {
    return this.categoryColors[this.categories.indexOf(name)] ?? '#e4e4e4';
  }

  load() {
    this.loading.set(true);
    this.loadError.set('');
    this.api.list().subscribe({
      next: (rows) => {
        this.transactions.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(
          'Não foi possível carregar as movimentações. Confira a conexão com a API e tente novamente.',
        );
        this.loading.set(false);
      },
    });
  }

  edit(transaction: Transaction) {
    if (this.saving()) return;
    this.editingId = transaction._id;
    this.draft = {
      description: transaction.description,
      type: transaction.type,
      category: transaction.category,
      date: transaction.date.slice(0, 10),
      amount: transaction.amount,
    };
    this.transactionForm?.resetForm(this.draft);
    this.formError.set('');
    this.message.set('');
    this.descriptionInput?.nativeElement.focus();
  }

  cancelEdit() {
    if (this.saving()) return;
    this.editingId = null;
    this.draft = this.emptyDraft();
    this.transactionForm?.resetForm(this.draft);
    this.formError.set('');
  }

  save(form: NgForm) {
    if (this.saving()) return;
    form.form.markAllAsTouched();
    this.formError.set('');
    this.message.set('');
    if (
      form.invalid ||
      !this.draft.description.trim() ||
      !Number.isFinite(this.draft.amount) ||
      this.draft.amount <= 0 ||
      Math.abs(this.draft.amount * 100 - Math.round(this.draft.amount * 100)) > 0.000001
    ) {
      this.formError.set(
        'Preencha os campos obrigatórios. O valor deve ser positivo e ter até duas casas decimais.',
      );
      return;
    }
    this.saving.set(true);
    const editingId = this.editingId;
    const input = { ...this.draft, description: this.draft.description.trim() };
    const request = editingId ? this.api.update(editingId, input) : this.api.create(input);
    request.subscribe({
      next: (saved) => {
        this.transactions.update((rows) =>
          editingId ? rows.map((t) => (t._id === saved._id ? saved : t)) : [saved, ...rows],
        );
        this.saving.set(false);
        this.cancelEdit();
        this.message.set(editingId ? 'Movimentação atualizada.' : 'Movimentação cadastrada.');
      },
      error: (error) => {
        this.saving.set(false);
        this.formError.set(
          error.error?.error || 'Não foi possível salvar a movimentação. Tente novamente.',
        );
      },
    });
  }

  remove(transaction: Transaction) {
    if (this.saving() || !window.confirm(`Excluir a movimentação “${transaction.description}”?`))
      return;
    this.saving.set(true);
    this.message.set('');
    this.formError.set('');
    this.api.delete(transaction._id).subscribe({
      next: () => {
        this.transactions.update((rows) => rows.filter((t) => t._id !== transaction._id));
        this.saving.set(false);
        if (this.editingId === transaction._id) this.cancelEdit();
        this.message.set('Movimentação excluída.');
      },
      error: () => {
        this.saving.set(false);
        this.formError.set('Não foi possível excluir a movimentação. Tente novamente.');
      },
    });
  }
}
