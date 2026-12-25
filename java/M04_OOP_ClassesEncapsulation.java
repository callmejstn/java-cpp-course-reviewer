/**
 * Module 04: OOP — Classes, Encapsulation, Constructor Chaining, Static Members.
 * Run: javac M04_OOP_ClassesEncapsulation.java && java M04_OOP_ClassesEncapsulation
 */
public class M04_OOP_ClassesEncapsulation {

    static class BankAccount {
        private static int nextAccountNumber = 1001; // Shared by all instances
        private final int accountNumber;
        private String owner;
        private double balance;

        // Constructor overloading with this(...) chaining
        public BankAccount(String owner) {
            this(owner, 0.0);
        }

        public BankAccount(String owner, double initialBalance) {
            if (owner == null || owner.isBlank()) {
                throw new IllegalArgumentException("Owner name cannot be blank.");
            }
            if (initialBalance < 0) {
                throw new IllegalArgumentException("Initial balance cannot be negative.");
            }
            this.accountNumber = nextAccountNumber++;
            this.owner = owner;
            this.balance = initialBalance;
        }

        public int getAccountNumber() { return accountNumber; }
        public String getOwner() { return owner; }
        public double getBalance() { return balance; }

        public void deposit(double amount) {
            if (amount <= 0) {
                throw new IllegalArgumentException("Deposit must be positive.");
            }
            balance += amount;
        }

        public boolean withdraw(double amount) {
            if (amount <= 0 || amount > balance) {
                return false;
            }
            balance -= amount;
            return true;
        }

        public static int getAccountsCreated() {
            return nextAccountNumber - 1001;
        }

        @Override
        public String toString() {
            return String.format("Account #%d (%s) — Balance: $%.2f", accountNumber, owner, balance);
        }
    }

    static class Student {
        private final String name;
        private double gpa;

        public Student(String name, double gpa) {
            this.name = name;
            setGpa(gpa);
        }

        public String getName() { return name; }
        public double getGpa() { return gpa; }

        public void setGpa(double gpa) {
            if (gpa < 0.0 || gpa > 4.0) {
                throw new IllegalArgumentException("GPA must be between 0.0 and 4.0.");
            }
            this.gpa = gpa;
        }

        public boolean isHonorRoll() {
            return gpa >= 3.5;
        }

        @Override
        public String toString() {
            return String.format("%s (GPA: %.2f, Honor Roll: %s)", name, gpa, isHonorRoll() ? "Yes" : "No");
        }
    }

    public static void main(String[] args) {
        System.out.println("=== Module 04: OOP — Classes & Encapsulation ===\n");

        BankAccount a1 = new BankAccount("Maya", 500.0);
        BankAccount a2 = new BankAccount("Liam"); // Uses chained constructor (0.0 balance)

        a1.deposit(150.0);
        boolean ok1 = a1.withdraw(200.0);
        boolean ok2 = a2.withdraw(50.0);

        System.out.println(a1 + " | withdraw $200: " + ok1);
        System.out.println(a2 + " | withdraw $50:  " + ok2);
        System.out.println("Total accounts created (static): " + BankAccount.getAccountsCreated() + "\n");

        Student s1 = new Student("Clara", 3.82);
        Student s2 = new Student("Noah", 3.15);
        System.out.println(s1);
        System.out.println(s2);
    }
}
