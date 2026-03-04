@echo off
echo Fixing missing database tables...
mysql -u root -p school_management < fix-missing-tables.sql
echo Database tables fixed!
pause