import pandas as pd  
import pygal  

#Loaded data with pandas
df = pd.read_csv('nutrients_cleaned.csv')

#Assigned variable to get a list of all unique food categories (Fruits, Vegetables,etc)
food_groups = df["Category"].unique()

#Used loop through each food category to generate a pie chart
for group in food_groups:
    #This filters the dataframe to only include rows for the current category
    group_data = df[df["Category"] == group]

    #sums up the total amount of each macronutrient in the category
    macros = {
        'Protein': group_data['Protein'].sum(),
        'Fat': group_data['Fat'].sum(),
        'Sat.Fat': group_data['Sat.Fat'].sum(),
        'Fiber': group_data['Fiber'].sum(),
        'Carbs': group_data['Carbs'].sum()
    }

    #checking if code worked by print the first few rows of the filtered df
    print(group_data.head())  

    #create new pie chart for this food category
    pie_chart = pygal.Pie()  
    pie_chart.title = f"Macronutrient Distribution in {group}"  

    #adding each macronutrient and its total value to the chart
    for macro, value in macros.items():
        pie_chart.add(macro, value)

    #formatting the filename so it's safe to save and generates specific name for each category
    #replaces "/" with "_"
    filename = f"{group.replace('/', '_')}_pie.svg"
    #renders charts to svg files with specific name
    pie_chart.render_to_file(filename)

#last print to confirm if code worked and files were actually saved
print("Pie charts were saved in the folder as SVG files for each food group/category.")
