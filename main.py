import json

expenses = []

# ---------- LOAD ----------
def load_data():
    global expenses
    try:
        with open("expenses.json", "r") as f:
            expenses = json.load(f)
    except:
        expenses = []


# ---------- SAVE ----------
def save_data():
    with open("expenses.json", "w") as f:
        json.dump(expenses, f)


# ---------- MENU ----------
def menu():
    print("\n==== Expense Tracker ====")
    print("1. Add Expense")
    print("2. View Expenses")
    print("3. Total Spending")
    print("4. Exit")


# ---------- ADD ----------
def add_expense():
    category = input("Enter category (Food/Travel/etc): ")
    amount = float(input("Enter amount: "))

    expense = {
        "category": category,
        "amount": amount
    }

    expenses.append(expense)
    save_data()
    print("Expense added successfully!")


# ---------- VIEW ----------
def view_expenses():
    if not expenses:
        print("No expenses found")
        return

    for e in expenses:
        print(e["category"], "-", e["amount"])


# ---------- TOTAL ----------
def total_spending():
    total = 0
    for e in expenses:
        total += e["amount"]

    print("Total spending =", total)


# ---------- MAIN ----------
load_data()

while True:
    menu()
    choice = input("Choose option: ")

    if choice == "1":
        add_expense()

    elif choice == "2":
        view_expenses()

    elif choice == "3":
        total_spending()

    elif choice == "4":
        print("Goodbye Bunny 😊")
        break

    else:
        print("Invalid choice")
