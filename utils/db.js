/**
 * SQLite数据库工具类
 */

let db = null;

/**
 * 初始化数据库
 */
export function initDatabase() {
    return new Promise((resolve, reject) => {
        // 打开数据库
        db = plus.sqlite.openDatabase({
            name: 'bookkeeping',
            path: '_doc/bookkeeping.db',
            success: function(e) {
                console.log('数据库打开成功');
                createTables().then(() => {
                    resolve(db);
                }).catch(err => {
                    reject(err);
                });
            },
            fail: function(e) {
                console.error('数据库打开失败', e);
                reject(e);
            }
        });
    });
}

/**
 * 创建数据表
 */
function createTables() {
    return new Promise((resolve, reject) => {
        // 创建账户表
        const createAccountsTable = `
            CREATE TABLE IF NOT EXISTS accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                balance REAL DEFAULT 0,
                create_time TEXT NOT NULL,
                update_time TEXT
            )
        `;
        
        // 创建交易记录表
        const createTransactionsTable = `
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                account_id INTEGER NOT NULL,
                type TEXT NOT NULL,
                amount REAL NOT NULL,
                description TEXT,
                create_time TEXT NOT NULL,
                FOREIGN KEY (account_id) REFERENCES accounts(id)
            )
        `;
        
        db.transaction(function(tx) {
            tx.executeSql(createAccountsTable, [], function() {
                console.log('账户表创建成功');
            }, function(error) {
                console.error('创建账户表失败', error);
                reject(error);
            });
            
            tx.executeSql(createTransactionsTable, [], function() {
                console.log('交易表创建成功');
            }, function(error) {
                console.error('创建交易表失败', error);
                reject(error);
            });
        }, function(error) {
            console.error('事务执行失败', error);
            reject(error);
        }, function() {
            console.log('所有表创建完成');
            resolve();
        });
    });
}

/**
 * 获取数据库实例
 */
export function getDatabase() {
    if (!db) {
        // 如果数据库未初始化，尝试初始化
        return initDatabase();
    }
    return Promise.resolve(db);
}

/**
 * 添加账户
 */
export function addAccount(name, initialBalance = 0) {
    return new Promise((resolve, reject) => {
        getDatabase().then(database => {
            const now = new Date().toISOString();
            const sql = 'INSERT INTO accounts (name, balance, create_time) VALUES (?, ?, ?)';
            database.transaction(function(tx) {
                tx.executeSql(sql, [name, initialBalance, now], function(tx, result) {
                    resolve(result.insertId);
                }, function(error) {
                    console.error('添加账户失败', error);
                    reject(error);
                });
            });
        }).catch(reject);
    });
}

/**
 * 获取所有账户
 */
export function getAllAccounts() {
    return new Promise((resolve, reject) => {
        getDatabase().then(database => {
            const sql = 'SELECT * FROM accounts ORDER BY create_time DESC';
            database.transaction(function(tx) {
                tx.executeSql(sql, [], function(tx, result) {
                    const accounts = [];
                    for (let i = 0; i < result.rows.length; i++) {
                        accounts.push(result.rows.item(i));
                    }
                    resolve(accounts);
                }, function(error) {
                    console.error('获取账户列表失败', error);
                    reject(error);
                });
            });
        }).catch(reject);
    });
}

/**
 * 添加交易记录
 */
export function addTransaction(accountId, type, amount, description = '') {
    return new Promise((resolve, reject) => {
        getDatabase().then(database => {
            const now = new Date().toISOString();
            const sql = 'INSERT INTO transactions (account_id, type, amount, description, create_time) VALUES (?, ?, ?, ?, ?)';
            
            database.transaction(function(tx) {
                // 插入交易记录
                tx.executeSql(sql, [accountId, type, amount, description, now], function(tx, result) {
                    // 更新账户余额
                    updateAccountBalance(accountId, type, amount).then(() => {
                        resolve(result.insertId);
                    }).catch(reject);
                }, function(error) {
                    console.error('添加交易记录失败', error);
                    reject(error);
                });
            });
        }).catch(reject);
    });
}

/**
 * 更新账户余额
 */
function updateAccountBalance(accountId, type, amount) {
    return new Promise((resolve, reject) => {
        getDatabase().then(database => {
            // 先获取当前余额
            const selectSql = 'SELECT balance FROM accounts WHERE id = ?';
            database.transaction(function(tx) {
                tx.executeSql(selectSql, [accountId], function(tx, result) {
                    if (result.rows.length > 0) {
                        let currentBalance = result.rows.item(0).balance;
                        // 根据交易类型更新余额
                        if (type === 'income') {
                            currentBalance += amount;
                        } else if (type === 'expense') {
                            currentBalance -= amount;
                        }
                        
                        // 更新账户余额
                        const updateSql = 'UPDATE accounts SET balance = ?, update_time = ? WHERE id = ?';
                        const now = new Date().toISOString();
                        tx.executeSql(updateSql, [currentBalance, now, accountId], function() {
                            resolve();
                        }, function(error) {
                            console.error('更新账户余额失败', error);
                            reject(error);
                        });
                    } else {
                        reject(new Error('账户不存在'));
                    }
                }, function(error) {
                    console.error('查询账户余额失败', error);
                    reject(error);
                });
            });
        }).catch(reject);
    });
}

/**
 * 获取账户的所有交易记录
 */
export function getAccountTransactions(accountId) {
    return new Promise((resolve, reject) => {
        getDatabase().then(database => {
            const sql = 'SELECT * FROM transactions WHERE account_id = ? ORDER BY create_time DESC';
            database.transaction(function(tx) {
                tx.executeSql(sql, [accountId], function(tx, result) {
                    const transactions = [];
                    for (let i = 0; i < result.rows.length; i++) {
                        transactions.push(result.rows.item(i));
                    }
                    resolve(transactions);
                }, function(error) {
                    console.error('获取交易记录失败', error);
                    reject(error);
                });
            });
        }).catch(reject);
    });
}

/**
 * 获取所有交易记录
 */
export function getAllTransactions() {
    return new Promise((resolve, reject) => {
        getDatabase().then(database => {
            const sql = `
                SELECT t.*, a.name as account_name 
                FROM transactions t 
                LEFT JOIN accounts a ON t.account_id = a.id 
                ORDER BY t.create_time DESC
            `;
            database.transaction(function(tx) {
                tx.executeSql(sql, [], function(tx, result) {
                    const transactions = [];
                    for (let i = 0; i < result.rows.length; i++) {
                        transactions.push(result.rows.item(i));
                    }
                    resolve(transactions);
                }, function(error) {
                    console.error('获取所有交易记录失败', error);
                    reject(error);
                });
            });
        }).catch(reject);
    });
}

/**
 * 删除账户（同时删除相关交易记录）
 */
export function deleteAccount(accountId) {
    return new Promise((resolve, reject) => {
        getDatabase().then(database => {
            database.transaction(function(tx) {
                // 先删除交易记录
                tx.executeSql('DELETE FROM transactions WHERE account_id = ?', [accountId], function() {
                    // 再删除账户
                    tx.executeSql('DELETE FROM accounts WHERE id = ?', [accountId], function() {
                        resolve();
                    }, function(error) {
                        console.error('删除账户失败', error);
                        reject(error);
                    });
                }, function(error) {
                    console.error('删除交易记录失败', error);
                    reject(error);
                });
            });
        }).catch(reject);
    });
}

