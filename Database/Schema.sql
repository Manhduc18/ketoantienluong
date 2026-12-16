CREATE TABLE Accounts(
 Login nvarchar(48) PRIMARY KEY, Salt binary(16) NOT NULL, Digest binary(32) NOT NULL,
 RoleName nvarchar(24) NOT NULL CHECK(RoleName IN(N'Quản trị',N'Nhân sự',N'Kế toán',N'Giám đốc'))
);
CREATE TABLE Employees(
 Id int IDENTITY PRIMARY KEY, Code nvarchar(16) NOT NULL UNIQUE,
 FullName nvarchar(80) NOT NULL, Department nvarchar(64) NOT NULL,
 Salary decimal(15,0) NOT NULL CHECK(Salary>0),
 InsuranceBase decimal(15,0) NOT NULL CHECK(InsuranceBase>=0),
 Dependents int NOT NULL CHECK(Dependents BETWEEN 0 AND 30), Active bit NOT NULL
);
CREATE TABLE Attendance(
 Period date NOT NULL, Emp int REFERENCES Employees NOT NULL,
 StandardDays decimal(4,1) NOT NULL, PaidDays decimal(4,1) NOT NULL,
 CHECK(StandardDays BETWEEN 1 AND 31 AND PaidDays BETWEEN 0 AND StandardDays),
 PRIMARY KEY(Period,Emp)
);
CREATE TABLE Adjustments(
 Id int IDENTITY PRIMARY KEY, Period date NOT NULL, Emp int REFERENCES Employees NOT NULL,
 Kind nvarchar(16) NOT NULL CHECK(Kind IN(N'Phụ cấp',N'Khấu trừ')),
 Reason nvarchar(100) NOT NULL, Amount decimal(15,0) NOT NULL CHECK(Amount>0)
);
CREATE INDEX IX_Adjustments ON Adjustments(Period,Emp);
CREATE TABLE Periods(Period date PRIMARY KEY, Locked bit NOT NULL DEFAULT 0,
 CalculatedBy nvarchar(48) REFERENCES Accounts, CalculatedAt datetime2, LockedBy nvarchar(48) REFERENCES Accounts);
CREATE TABLE Payroll(
 Period date REFERENCES Periods NOT NULL, Emp int REFERENCES Employees NOT NULL,
 Code nvarchar(16) NOT NULL, FullName nvarchar(80) NOT NULL, Department nvarchar(64) NOT NULL,
 StandardDays decimal(4,1) NOT NULL, PaidDays decimal(4,1) NOT NULL,
 Salary decimal(15,0) NOT NULL, Earned decimal(15,0) NOT NULL, Bonus decimal(15,0) NOT NULL,
 Social decimal(15,0) NOT NULL, Health decimal(15,0) NOT NULL, Unemployment decimal(15,0) NOT NULL,
 Relief decimal(15,0) NOT NULL, Taxable decimal(15,0) NOT NULL, Tax decimal(15,0) NOT NULL,
 Deduction decimal(15,0) NOT NULL, Net decimal(15,0) NOT NULL,
 PRIMARY KEY(Period,Emp)
);
GO
CREATE FUNCTION dbo.PersonalTax(@v decimal(18,0)) RETURNS decimal(18,0)
AS BEGIN
 RETURN ROUND(CASE WHEN @v<=0 THEN 0
 WHEN @v<=10000000 THEN @v*0.05
 WHEN @v<=30000000 THEN 500000+(@v-10000000)*0.10
 WHEN @v<=60000000 THEN 2500000+(@v-30000000)*0.20
 WHEN @v<=100000000 THEN 8500000+(@v-60000000)*0.30
 ELSE 20500000+(@v-100000000)*0.35 END,0);
END
GO
CREATE PROCEDURE dbo.CalculatePayroll @p date,@login nvarchar(48)
AS
BEGIN
 SET NOCOUNT ON;
 SET XACT_ABORT ON;
 BEGIN TRAN;
 IF EXISTS(SELECT 1 FROM Periods WITH(UPDLOCK,HOLDLOCK) WHERE Period=@p AND Locked=1)
 THROW 51000,N'Kỳ lương đã khóa.',1;
 IF NOT EXISTS(SELECT 1 FROM Attendance WHERE Period=@p)
 THROW 51000,N'Chưa có dữ liệu chấm công.',1;
 IF EXISTS(SELECT 1 FROM Employees e WHERE (e.Active=1 OR EXISTS
  (SELECT 1 FROM Adjustments WHERE Period=@p AND Emp=e.Id))
  AND NOT EXISTS(SELECT 1 FROM Attendance WHERE Period=@p AND Emp=e.Id))
 THROW 51000,N'Còn nhân viên thiếu công. Hãy bổ sung hoặc ghi 0 công.',1;

 IF NOT EXISTS(SELECT 1 FROM Periods WHERE Period=@p) INSERT Periods(Period) VALUES(@p);
 UPDATE Periods SET CalculatedBy=@login,CalculatedAt=SYSDATETIME() WHERE Period=@p;
 DELETE Payroll WHERE Period=@p;
 ;WITH Extras AS (
 SELECT Emp,SUM(CASE WHEN Kind=N'Phụ cấp' THEN Amount ELSE 0 END) Bonus,
 SUM(CASE WHEN Kind=N'Khấu trừ' THEN Amount ELSE 0 END) Deduction
 FROM Adjustments WHERE Period=@p GROUP BY Emp
 ), Gross AS (
 SELECT e.*,a.PaidDays,a.StandardDays,ROUND(e.Salary*a.PaidDays/a.StandardDays,0) Earned,
 ISNULL(x.Bonus,0) Bonus, ISNULL(x.Deduction,0) Deduction,
 ROUND(InsuranceBase*0.08,0) Social, ROUND(InsuranceBase*0.015,0) Health,
 ROUND(InsuranceBase*0.01,0) Unemployment,15500000+6200000*Dependents Relief
 FROM Attendance a JOIN Employees e ON e.Id=a.Emp LEFT JOIN Extras x ON e.Id=x.Emp WHERE a.Period=@p
 ), Income AS (
 SELECT *,Earned+Bonus-Social-Health-Unemployment IncomeBeforeTax FROM Gross
 )
 INSERT Payroll
 SELECT @p,Id,Code,FullName,Department,StandardDays,PaidDays,Salary,Earned,Bonus,
 Social,Health,Unemployment,Relief,CASE WHEN IncomeBeforeTax>Relief THEN IncomeBeforeTax-Relief ELSE 0 END,
 t.Tax,Deduction,IncomeBeforeTax-t.Tax-Deduction FROM Income
 CROSS APPLY(SELECT dbo.PersonalTax(IncomeBeforeTax-Relief) Tax)t;
 IF EXISTS(SELECT 1 FROM Payroll WHERE Period=@p AND Net<0)
 THROW 51000,N'Thực lĩnh âm. Kiểm tra công, mức đóng bảo hiểm và khấu trừ.',1;
 COMMIT;
END
