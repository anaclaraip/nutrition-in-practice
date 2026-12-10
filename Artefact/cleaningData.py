#This python file "cleaningData" is used to clean the Food Macro Nutrients data I found on Kaggle.
#The data set contained fields I did not need and other fields with wrongly formatted data.
#The input of this code is a csv file and the output is a cleaned csv file.
#I learned the data structures and functions used throughout the code via -
# the pandas' "User Guide" documentation whenever I faced a new problem while developing the code.
#I had also already previously learned some of the functions from a previous ALT 2 project -
# and the guiding doc my teacher provided us with back in 5th year.

#Imported the Pandas library to manipulate the data in my csv file.
#Used the alias "as" to make it shorter: pd.
import pandas as pd

#Pandas' "read_csv" function reads a csv file and returns a DataFrame, which is a dictionary of lists.
#Data frames are used to read two dimensional datas or tabular data, such as a csv file.
df = pd.read_csv('nutrients_csvfile.csv')

#Throughout development I ran the python print function to accompany the changes my code would affect on the DataFrame
#Printed the entire table by passing it as a parameter to print, but the Shell of Thonny limits the
##amount of lines and columns that can be displayed.
print(df)

#Function "shape" shows us how many rows (x) and columns (y) are in my data set (x, y).
print("Shape of dataset:", df.shape)

#Function "info" displays the information about the data set and the data types (class, RangeIndex (y values),
##Data Columns (x values), memory usage).
print(df.info())

#Function "isnull" with "sum" counts how many zeros (null values) are in each collumn.
print(df.isnull().sum())

#Function "describe" shows a summary of the statistics: count, unique (number of values), top (most frequent value) and
##frequency of the most frequent top value.
#Repeated it multiple times in my code as this is useful to inspect how the data changes throughout
##the code and check if it's working properly.
print(df.describe())

#The "drop" function is used to get rid of/ delete whatever you write next. There are many variations
#of this that I used throughout the code but each does slightly different thing.
#Several DataFrame functions have a default "inplace=False" parameter.
#"inplace = false" means it does not change the original variable "df", instead returns another DataFrame.
#Therefore I specified inplace=True so that it changes "df" instead of -
# needing to put into a new DataFrame variable, such as "df_no_measure"
# of type DataFrame, making it so that I only need 1 DataFrame variable throughout the code.

#This line code removes the "Measure" column entirely.
#I did this because I thought the measure column was useless as it's not as accurate as making all
# macros equivalent to 100g of food.
df.drop(columns=["Measure"], inplace=True)

print(df.describe())

#Drop_duplicates removes duplicate values (in the food column only since the numbers can be repeated
##without interfeering with each other). E.g.: Butter shows up 3 times which is not necessary.
df.drop_duplicates(subset=["Food"], inplace=True)

#We can check if the code above worked by calling this function again.
#Since the count and unique values on the Food column are equal, as opposed to the previous time this
##was called, we know that the duplicate foods were efficiently removed.
print(df.describe())

#Removes food with empty values for any of the columns.
df.dropna(inplace=True)

#Since output changed since last time, code worked.
print(df.describe())

# We use function loc to find all columns for a specific value (food "Milk skim "in this case, which is in index "1")
#This helps me to troubleshoot functions that I develop or use to see what my next step should be.
print(df.loc[1])

#Replaced all values of t with 0 as they mean very close to 0 according to the Kaggle site I got my
##data set from.
#To_replace tells the code what we're replacing, value tells what it should replace it with and
##inplace=true makes the code perform operation inplace and return None.
df.replace(to_replace='t', value=0, inplace=True)

#Noiced there was also a lot of "a"'s and "/"'s in my code so I let them equal to 0 as that could be
##a problem when generating things such as graphs.
df.replace(to_replace='a', value=0, inplace=True)
df.replace(to_replace='/', value=' ', inplace=True)

#Calculated the mean value as I found one range in my data set: for Artichoes, it has a "8-44" range.
#Also, there was a negative -1 value for French fries, which I replaced for 1.
#There were likely ways I could have done this all through code instead of spotting the errors and
##cleaning them but due to the time restrains I decided to follow with what I already knew worked.
df.replace(to_replace='8-44', value='26', inplace=True)
df.replace(to_replace='-1', value='1', inplace=True)


#Replaced the Vegatables and Fruits values in the "category" collumn with letter ranges all into 1
##category each (also to facilitate with the vizualizations later on).
df.replace(to_replace='Vegetables A-E', value='Vegetables', inplace=True)
df.replace(to_replace='Vegetables F-P', value='Vegetables', inplace=True)
df.replace(to_replace='Vegetables R-Z', value='Vegetables', inplace=True)

df.replace(to_replace='Fruits A-F', value='Fruits', inplace=True)
df.replace(to_replace='Fruits G-P', value='Fruits', inplace=True)
df.replace(to_replace='Fruits R-Z', value='Fruits', inplace=True)

#I kept calling the following to check if my code was working but I no longer need them so I set
##them as comments:
    #print(df.loc[1])
    #print(df.loc[2])
    #print(df)
    #print(df.loc[105])
    #print(df.loc[105])
    #print(df.loc[141])
    #print(df.loc[141])


#Transformed all numeric columns to actual numeric instead of string in order to be able to perform
##the next step of the code.
df['Grams'] = pd.to_numeric(df['Grams'], errors='coerce')
df['Calories'] = pd.to_numeric(df['Calories'], errors='coerce')
df['Protein'] = pd.to_numeric(df['Protein'], errors='coerce')
df['Sat.Fat'] = pd.to_numeric(df['Sat.Fat'], errors='coerce')
df['Fat'] = pd.to_numeric(df['Fat'], errors='coerce')
df['Carbs'] = pd.to_numeric(df['Carbs'], errors='coerce')
df['Fiber'] = pd.to_numeric(df['Fiber'], errors='coerce')

print(df.loc[0])

#Recalculated the macros to be equivalent to 100 gram of food using DataFrame apply function to
##perform cross multiplication of each Macro according to the reference value of Grams.
#lambda row means that we create the function within the apply call instead of having to create a
##new function and call it here.
#axis = 1 means that we are calculating values for a column and not for a row.
#In addition I used the round function to simplify the result with only 1 decimal place isntead of
##the default of 6 and make it look cleaner.
df['Calories'] = df.apply(lambda row: round(row['Calories'] * 100 / row['Grams'], 1), axis=1)
df['Protein'] = df.apply(lambda row: round(row['Protein'] * 100 / row['Grams'], 1), axis=1)
df['Sat.Fat'] = df.apply(lambda row: round(row['Sat.Fat'] * 100 / row['Grams'], 1), axis=1)
df['Fat'] = df.apply(lambda row: round(row['Fat'] * 100 / row['Grams'], 1), axis=1)
df['Carbs'] = df.apply(lambda row: round(row['Carbs'] * 100 / row['Grams'], 1), axis=1)
df['Fiber'] = df.apply(lambda row: round(row['Fiber'] * 100 / row['Grams'], 1), axis=1)

#Dropped the Grams column as it would be useless now as all its values would be = 100.
df.drop(columns=["Grams"], inplace=True)

#Since the print(df) doesn't show the entire file in the Thonny Shell and I didn't find a way for it to do so, I kept
##checking my updated file to know what my next step would be.
#Since the index of the file is different than the index the code deals with (I couldn't figure out
##exactly why), I used the code below to find the index of a specific value in the "Food" column and
###then use the value printed to drop the collumns that I found didn't serve the system.

    #index_number = df[df["Food"] == "Bran flakes"].index
    #index_number = df[df["Food"] == "White, 20 slices, or"].index
    #print(index_number)  # Outputs the index number(s)

#For example, I noticed the foods "Fortified Milk", "White, 20 slices, or" and "Whole-wheat" had
##empty or simply wrong values and I wasn't able to figure out the reason behind the empty cells,
###therefore I thought it was more practical to simply remove the 4 rows for now as they likely won't
####be that significant. Most of the indexes below were close to the original ones in the file so I
#####didn't need the previous code for all of them.
#The index number specifies exactly which row I wish to be removed.
df.drop(index=[4], inplace=True)
df.drop(index=[82], inplace=True)
df.drop(index=[220], inplace=True)
df.drop(index=[223], inplace=True)
df.drop(index=[224], inplace=True)
df.drop(index=[297], inplace=True)

print(df.loc[0])

#The data cleaning is completed. The code below saves the updated/ cleaned DataFrame to a new CSV
##file, index=false means I'm not exporting the index/ doesn't take into account the numbers on the
###left.
df.to_csv("nutrients_cleaned.csv", index=False)

#Final print of the DF to check if the final product is okay to use.
print (df)