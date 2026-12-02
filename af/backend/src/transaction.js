import mongoose from "mongoose";

export const categories = [
  "Salário",
  "Freelance",
  "Alimentação",
  "Moradia",
  "Transporte",
  "Saúde",
  "Educação",
  "Lazer",
  "Outros",
];

const schema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, enum: ["income", "expense"], required: true },
    category: { type: String, enum: categories, required: true },
    date: { type: String, required: true },
    amountCents: { type: Number, required: true, min: 1, max: 99999999999 },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_document, result) {
        result.amount = result.amountCents / 100;
        delete result.amountCents;
        return result;
      },
    },
  },
);

export const Transaction = mongoose.model("Transaction", schema);

export function validateTransaction(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    return { error: "Envie um objeto JSON válido." };
  const fields = ["description", "type", "category", "date", "amount"];
  if (Object.keys(body).some((key) => !fields.includes(key)))
    return { error: "Há campos não permitidos na movimentação." };
  if (partial && Object.keys(body).length === 0)
    return { error: "Informe pelo menos um campo para atualizar." };
  if (!partial && fields.some((key) => !(key in body)))
    return { error: "Preencha descrição, tipo, categoria, data e valor." };
  const value = {};
  if ("description" in body) {
    if (
      typeof body.description !== "string" ||
      !body.description.trim() ||
      body.description.trim().length > 120
    )
      return { error: "A descrição deve ter entre 1 e 120 caracteres." };
    value.description = body.description.trim();
  }
  if ("type" in body) {
    if (!["income", "expense"].includes(body.type))
      return { error: "Tipo deve ser income (receita) ou expense (despesa)." };
    value.type = body.type;
  }
  if ("category" in body) {
    if (!categories.includes(body.category))
      return { error: "Selecione uma categoria válida." };
    value.category = body.category;
  }
  if ("date" in body) {
    if (
      typeof body.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.date) ||
      body.date < "0001-01-01" ||
      !Number.isFinite(Date.parse(body.date)) ||
      new Date(body.date).toISOString().slice(0, 10) !== body.date
    )
      return { error: "Informe uma data válida no formato YYYY-MM-DD." };
    value.date = body.date;
  }
  if ("amount" in body) {
    const amount = body.amount;
    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > 999999999.99 ||
      !/^\d+(\.\d{1,2})?$/.test(String(amount))
    )
      return {
        error:
          "O valor deve ser positivo, com no máximo duas casas decimais e até R$ 999.999.999,99.",
      };
    value.amountCents = Math.round(amount * 100);
  }
  return { value };
}
