Recipe Rush / Plated

RUN THE APP

1. Install Node.js and MongoDB Community Server.
2. Start MongoDB on your computer.
   On Windows, open Start, search for Services, and open the Services app.
   Find MongoDB Server (or MongoDB), right-click it, and choose Start.
   If its status is already Running, MongoDB is ready.

   You can also open PowerShell as Administrator and run:
      Start-Service MongoDB
      Get-Service MongoDB

3. Open a terminal in the project folder and run:
   npm install
4. Start the website:
   npm start
5. Open http://localhost:3000/ in your browser and log in.

LOAD SAMPLE DATA

In another terminal opened in the project folder, run:
   npm run seed

To see the saved data in the terminal, run:
   npm run show-data

The sample accounts use the password placeholder123.

VIEW DATA IN MONGODB COMPASS

1. Open MongoDB Compass.
2. Connect to mongodb://127.0.0.1:27017
3. Open the recipe-rush database and browse its collections.

