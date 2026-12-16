using System;
using System.Data;
using System.Data.SqlClient;
using System.IO;
using System.Text.RegularExpressions;

namespace LedgerPay.DAL;
internal sealed class Database
{
    readonly string name;
    readonly string server = Environment.GetEnvironmentVariable("LEDGERPAY_SERVER") ?? @"(localdb)\MSSQLLocalDB";
    internal Database(bool test = false) => name = test ? "LedgerPay_Test_" + Guid.NewGuid().ToString("N") : "LedgerPayVN";

    SqlConnection Open(string catalog)
    {
        var c = new SqlConnection(new SqlConnectionStringBuilder {
            DataSource = server, InitialCatalog = catalog, IntegratedSecurity = true, ConnectTimeout = 30
        }.ConnectionString);
        c.Open();
        return c;
    }

    internal string Script(string file)
    {
        using var reader = new StreamReader(typeof(Database).Assembly.GetManifestResourceStream("LedgerPay.Database." + file + ".sql"));
        return reader.ReadToEnd();
    }

    internal void Initialize()
    {
        using var master = Open("master");
        new SqlCommand($"IF DB_ID('{name}') IS NULL CREATE DATABASE [{name}]", master).ExecuteNonQuery();
        using var c = Open(name);
        using var tx = c.BeginTransaction();
        if (new SqlCommand("SELECT OBJECT_ID('dbo.Accounts')",c,tx).ExecuteScalar() == DBNull.Value)
            foreach (var sql in Regex.Split(Script("Schema"), @"(?m)^GO\r?$"))
                new SqlCommand(sql,c,tx).ExecuteNonQuery();
        tx.Commit();
    }

    internal void CleanupTest()
    {
        if (!name.StartsWith("LedgerPay_Test_")) throw new InvalidOperationException();
        SqlConnection.ClearAllPools();
        using var master = Open("master");
        new SqlCommand($"DROP DATABASE [{name}]", master).ExecuteNonQuery();
    }

    internal DataTable Run(string sql, params object[] pairs)
    {
        using var connection = Open(name);
        using var command = new SqlCommand(sql,connection);
        for(int i=0;i<pairs.Length;i+=2)
            command.Parameters.AddWithValue("@"+pairs[i],pairs[i+1]);
        var data = new DataTable();
        try { new SqlDataAdapter(command).Fill(data); }
        catch(SqlException ex) when(ex.Number==2627 || ex.Number==2601)
        { throw new ArgumentException("Mã hoặc tài khoản này đã tồn tại."); }
        return data;
    }
}
