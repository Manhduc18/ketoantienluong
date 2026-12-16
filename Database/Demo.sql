INSERT Employees VALUES
('NV001',N'Nguyễn Hoài An',N'Kế toán',24000000,20000000,1,1),
('NV002',N'Trần Nhật Minh',N'Kinh doanh',32000000,28000000,0,1),
('NV003',N'Lê Thanh Hà',N'Nhân sự',18500000,16000000,0,1),
('NV004',N'Đặng Anh Khoa',N'Công nghệ',45000000,40000000,2,1),
('NV005',N'Phan Mai Chi',N'Kế toán',17000000,15000000,0,1),
('NV006',N'Vũ Gia Huy',N'Công nghệ',27000000,24000000,1,1),
('NV007',N'Đỗ Khánh Linh',N'Kinh doanh',22000000,18000000,0,1),
('NV008',N'Bùi Việt Anh',N'Nhân sự',14000000,12000000,0,1);
INSERT Attendance SELECT @p,Id,22,CASE Code WHEN 'NV003' THEN 21.5 WHEN 'NV005' THEN 20 ELSE 22 END FROM Employees;
INSERT Adjustments SELECT @p,Id,N'Phụ cấp',N'Trách nhiệm',1000000 FROM Employees WHERE Code IN ('NV001','NV002','NV004');
INSERT Adjustments SELECT @p,Id,N'Khấu trừ',N'Tạm ứng',2000000 FROM Employees WHERE Code='NV002';
