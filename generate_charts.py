import csv
import json
import pandas as pd

# Filter pandas dataframe by column names and values.
def filter_dataframe(df, filters):
    filtered = df
    for key in filters:
        filtered = filtered[filtered[key].isin(filters[key])]
    return filtered

wdi_data = pd.read_csv('data/wdi_data/wdi_data.csv')

with open('data/wdi_data/series_codes.json', 'r', encoding='utf-8') as jsonFile:
    codes = json.load(jsonFile)


# filtered_data = filter_dataframe(wdi_data, {
#     'Series Code': [codes['Birth rate'], codes['Death rate']],
#     'Country Code': ['AFG'],
# })

# with pandas.option_context('display.max_rows', None, 'display.max_columns', None):
#     print(filtered_data)

def generate_scatterplot():
    pass

def generate_population_pyramid(df, country_code):
    
    def cross_multiply_dataframes(total_df, percent_df):
        id_cols = ["Country Name", "Country Code", "Series Name", "Series Code"]

        total_df = total_df.melt(id_vars=id_cols, var_name='Year', value_name='Total')

        percent_df["Sex"] = percent_df["Series Code"].str.extract(r"\.(MA|FE)\.")
        percent_df["Sex"] = percent_df["Sex"].map({"MA": "Male", "FE": "Female"})
        percent_df["Ages"] = percent_df["Series Code"].str.extract(r"SP\.POP\.([^.]+)\.(?:MA|FE)\.5Y")
        percent_df["Ages"] = percent_df["Ages"].str[:2] + "-" + percent_df["Ages"].str[2:]
        percent_df = percent_df.melt(id_vars=id_cols + ["Sex", "Ages"], var_name="Year", value_name="Percent")

        merged = percent_df.merge(
            total_df,
            on=["Country Name", "Country Code", "Year"],
            suffixes=("_percent", "_total")
        )

        merged["Percent"] = pd.to_numeric(merged["Percent"], errors="coerce")
        merged["Total"] = pd.to_numeric(merged["Total"], errors="coerce")
        merged["Population"] = ((merged["Percent"] / 100) * merged["Total"]).round().astype("Int64")

        return merged[[
            "Country Name", "Country Code", "Sex", "Ages", "Year", "Population"
        ]]

    return pd.concat([
        cross_multiply_dataframes(
            filter_dataframe(df, {
                'Series Code': [codes['Female population']],
                'Country Code': [country_code],
            }),
            filter_dataframe(df, {
                'Series Code': codes['Female population, percent half-decades'],
                'Country Code': [country_code],
            }),
        ),
        cross_multiply_dataframes(
            filter_dataframe(df, {
                'Series Code': [codes['Male population']],
                'Country Code': [country_code],
            }),
            filter_dataframe(df, {
                'Series Code': codes['Male population, percent half-decades'],
                'Country Code': [country_code],
            }),
        )
    ], ignore_index=True)


with pd.option_context('display.max_rows', None, 'display.max_columns', None):
    
    df = generate_population_pyramid(wdi_data, 'AFG')
    df.to_csv('data/charts/pyramids/AFG.csv')

    # df_pivoted = pd.melt(df, id_vars=["Series Code"], var_name="Year", value_name="Value")
    
    # print(codes['Male population, percent half-decades'])
