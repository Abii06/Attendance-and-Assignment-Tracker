import time
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select
import os

BASE_URL = "http://localhost:5173"

@pytest.fixture(scope="session")
def driver():
    options = webdriver.ChromeOptions()
    options.add_argument('--headless')
    options.add_argument('--no-sandbox')
    options.add_argument('--disable-dev-shm-usage')
    options.add_argument('--window-size=1920,1080')
    driver = webdriver.Chrome(options=options)
    driver.implicitly_wait(5)
    yield driver
    driver.quit()

@pytest.fixture(autouse=True)
def clean_state(driver):
    # This runs before each test
    driver.execute_cdp_cmd('Storage.clearDataForOrigin', {
        "origin": BASE_URL,
        "storageTypes": "all"
    })
    driver.get(BASE_URL)
    driver.delete_all_cookies()
    yield

def wait_and_click(driver, xpath, timeout=10):
    wait = WebDriverWait(driver, timeout)
    element = wait.until(EC.element_to_be_clickable((By.XPATH, xpath)))
    # Use javascript click to bypass any overlay issues
    driver.execute_script("arguments[0].click();", element)
    return element

def wait_and_send_keys(driver, xpath, text, timeout=10):
    wait = WebDriverWait(driver, timeout)
    element = wait.until(EC.visibility_of_element_located((By.XPATH, xpath)))
    element.clear()
    element.send_keys(text)
    return element

def login(driver, username, password):
    driver.get(f"{BASE_URL}/login")
    wait_and_send_keys(driver, "//input[@name='username']", username)
    wait_and_send_keys(driver, "//input[@name='password']", password)
    wait_and_click(driver, "//button[@type='submit']")
    time.sleep(2) # Wait for navigation

def logout(driver):
    try:
        wait_and_click(driver, "//button[@title='Logout']", timeout=5)
        time.sleep(1) # Wait for redirect
    except Exception:
        pass # The clean_state fixture will handle it anyway

def test_admin_flow(driver):
    login(driver, "admin", "Admin123")
    WebDriverWait(driver, 10).until(EC.url_contains("dashboard"))

    wait_and_send_keys(driver, "//input[@name='username']", "teacher1")
    wait_and_send_keys(driver, "//input[@name='fullName']", "John Teacher")
    wait_and_send_keys(driver, "//input[@name='email']", "teacher1@example.com")
    
    role_select = Select(driver.find_element(By.XPATH, "//select[@name='role']"))
    role_select.select_by_value("TEACHER")
    
    wait_and_click(driver, "//button[contains(text(), 'Create User Profile')]")
    time.sleep(2)

    wait_and_send_keys(driver, "//input[@name='username']", "student1")
    wait_and_send_keys(driver, "//input[@name='fullName']", "Alice Student")
    wait_and_send_keys(driver, "//input[@name='email']", "student1@example.com")
    
    role_select = Select(driver.find_element(By.XPATH, "//select[@name='role']"))
    role_select.select_by_value("STUDENT")
    
    wait_and_click(driver, "//button[contains(text(), 'Create User Profile')]")
    time.sleep(2)
    logout(driver)

def test_teacher_flow(driver):
    login(driver, "teacher1", "Teacher123")
    WebDriverWait(driver, 10).until(EC.url_contains("dashboard"))

    wait_and_click(driver, "//a[@href='/assignments']")
    time.sleep(1)
    
    wait_and_click(driver, "//button[contains(., 'Create New')]")
    wait_and_send_keys(driver, "//input[@name='title']", "Automation Assignment")
    wait_and_send_keys(driver, "//input[@name='course']", "Computer Science")
    
    date_input = driver.find_element(By.XPATH, "//input[@name='deadline']")
    driver.execute_script("arguments[0].value = '2026-12-31'; arguments[0].dispatchEvent(new Event('change'))", date_input)
    
    wait_and_click(driver, "//button[contains(., 'Save Assignment')]")
    time.sleep(2)
    logout(driver)

def test_student_flow(driver):
    login(driver, "student1", "Student123")
    WebDriverWait(driver, 10).until(EC.url_contains("dashboard"))

    wait_and_click(driver, "//a[@href='/assignments']")
    time.sleep(1)
    
    wait_and_click(driver, "//button[contains(., 'Upload Work')]")
    time.sleep(1)

    with open("dummy.txt", "w") as f:
        f.write("This is my assignment upload")
    
    file_input = driver.find_element(By.XPATH, "//input[@type='file']")
    file_input.send_keys(os.path.abspath("dummy.txt"))
    
    wait_and_click(driver, "//button[contains(., 'Submit')]")
    time.sleep(2)

    submitted = driver.find_element(By.XPATH, "//*[contains(text(), 'Submitted')]")
    assert submitted is not None

    logout(driver)
    if os.path.exists("dummy.txt"):
        os.remove("dummy.txt")
