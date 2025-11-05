# Troubleshooting MongoDB Connection Issues

## Common Issues and Solutions

### 1. MONGODB_URI Not Found Error

**Error Message:**
```
MONGODB_URI is not defined. Please create a .env.local file...
```

**Solution:**
1. Create a `.env.local` file in the root directory (same level as `package.json`)
2. Add your MongoDB URI:
   ```env
   MONGODB_URI=mongodb://localhost:27017/intervue
   ```
   OR for MongoDB Atlas:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/intervue
   ```
3. Restart your development server:
   ```bash
   npm run dev
   ```

### 2. MongoDB Connection Failed

**Error Message:**
```
MongoServerError: connection timed out
```
or
```
MongooseError: connect ECONNREFUSED
```

**Solutions:**

#### For Local MongoDB:
1. **Check if MongoDB is running:**
   - Windows: Open Services and check if MongoDB service is running
   - Mac/Linux: Run `brew services list` or `systemctl status mongod`
   - Or try: `mongosh` to connect to MongoDB shell

2. **Start MongoDB:**
   - Windows: Start MongoDB service from Services
   - Mac: `brew services start mongodb-community`
   - Linux: `sudo systemctl start mongod`

3. **Verify the connection string:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/intervue
   ```

#### For MongoDB Atlas (Cloud):
1. **Check your connection string format:**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/intervue?retryWrites=true&w=majority
   ```

2. **Verify your credentials:**
   - Make sure username and password are correct
   - Replace `<password>` with your actual password (URL-encoded if needed)

3. **Check IP Whitelist:**
   - Go to MongoDB Atlas → Network Access
   - Add your IP address or use `0.0.0.0/0` for development (NOT recommended for production)

4. **Check Database User:**
   - Make sure you've created a database user in Atlas
   - User should have read/write permissions

### 3. Environment Variables Not Loading

**If `.env.local` exists but variables aren't loading:**

1. **Make sure the file is in the root directory** (same level as `package.json`)

2. **Check file name:** It must be exactly `.env.local` (not `.env`, `.env.local.txt`, etc.)

3. **Restart the server** after creating/modifying `.env.local`:
   ```bash
   # Stop the server (Ctrl+C)
   npm run dev
   ```

4. **Check for typos:** Variable names are case-sensitive
   - ✅ `MONGODB_URI`
   - ❌ `mongodb_uri` or `MONGODB_uri`

5. **No spaces around `=`**:
   - ✅ `MONGODB_URI=mongodb://localhost:27017/intervue`
   - ❌ `MONGODB_URI = mongodb://localhost:27017/intervue`

### 4. Authentication Errors

**Error: "Authentication failed"**

1. **For MongoDB Atlas:**
   - Username and password are case-sensitive
   - Special characters in password need to be URL-encoded:
     - `@` becomes `%40`
     - `#` becomes `%23`
     - `:` becomes `%3A`
   - Example: If password is `p@ssw#rd`, use `p%40ssw%23rd`

2. **Check database user permissions:**
   - User should have `readWrite` role on the database

### 5. Testing Your Connection

**Test MongoDB connection manually:**

1. **For local MongoDB:**
   ```bash
   mongosh
   # or
   mongo
   ```

2. **For MongoDB Atlas:**
   - Use the connection string in MongoDB Compass
   - Or test via `mongosh`:
   ```bash
   mongosh "mongodb+srv://username:password@cluster.mongodb.net/intervue"
   ```

### 6. Port Already in Use

**Error: "Port 27017 is already in use"**

1. **Check if MongoDB is already running:**
   ```bash
   # Windows
   netstat -ano | findstr :27017
   
   # Mac/Linux
   lsof -i :27017
   ```

2. **If you have multiple MongoDB instances:**
   - Use a different port in your connection string:
   ```env
   MONGODB_URI=mongodb://localhost:27018/intervue
   ```

### 7. Next.js Specific Issues

**If using a custom server (`server.js`):**

The `server.js` file now automatically loads `.env.local` using `dotenv`. Make sure:
1. `dotenv` package is installed (already added)
2. `.env.local` file exists in root directory
3. Server is restarted after changes

### Quick Diagnostic Steps

1. ✅ Verify `.env.local` exists in root directory
2. ✅ Check `MONGODB_URI` is correctly spelled
3. ✅ Restart development server
4. ✅ Test MongoDB connection manually
5. ✅ Check MongoDB service is running (for local)
6. ✅ Verify IP whitelist (for Atlas)
7. ✅ Check database user credentials (for Atlas)

### Getting Help

If you're still experiencing issues:

1. Check the error message in the terminal/console
2. Verify your `.env.local` file format
3. Test your MongoDB connection string with `mongosh` or MongoDB Compass
4. Check MongoDB logs for more details

